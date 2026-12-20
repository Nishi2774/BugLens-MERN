import { Router } from 'express';
import mongoose from 'mongoose';
import Bug from '../models/Bug.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import auth from '../middleware/auth.js';

const router = Router();
router.use(auth);
const priorities = ['Critical', 'High', 'Medium', 'Low'];
const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
const populateBug = (query) => query
  .populate('reporter', 'name email')
  .populate('assignee', 'name email')
  .populate('comments.author', 'name email')
  .populate('history.actor', 'name email')
  .populate('project', 'name');
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function accessibleProject(projectId, userId) {
  return Project.findOne({ _id: projectId, $or: [{ owner: userId }, { members: userId }] });
}

async function validateAssignee(assigneeId, project, res) {
  if (!assigneeId) return null;
  if (!mongoose.isValidObjectId(assigneeId)) {
    res.status(400).json({ message: 'Invalid assignee identifier' });
    return undefined;
  }
  const isMember = project.members.some((id) => id.equals(assigneeId)) || project.owner.equals(assigneeId);
  if (!isMember) {
    res.status(400).json({ message: 'Assignee must be a member of this project' });
    return undefined;
  }
  const userExists = await User.exists({ _id: assigneeId });
  if (!userExists) {
    res.status(400).json({ message: 'Assignee account was not found' });
    return undefined;
  }
  return assigneeId;
}

router.get('/', async (req, res) => {
  const { project, status, priority, search, assignee } = req.query;
  const projects = await Project.find({ $or: [{ owner: req.user._id }, { members: req.user._id }] }).distinct('_id');
  const filter = { project: { $in: projects } };
  if (project) {
    if (!mongoose.isValidObjectId(project) || !projects.some((id) => id.equals(project))) {
      return res.status(403).json({ message: 'You do not have access to this project' });
    }
    filter.project = project;
  }
  if (status && statuses.includes(status)) filter.status = status;
  if (priority && priorities.includes(priority)) filter.priority = priority;
  if (assignee === 'me') filter.assignee = req.user._id;
  if (search) {
    const safeSearch = escapeRegex(String(search).slice(0, 100));
    filter.$or = [{ title: { $regex: safeSearch, $options: 'i' } }, { description: { $regex: safeSearch, $options: 'i' } }];
  }
  res.json(await populateBug(Bug.find(filter)).sort({ updatedAt: -1 }));
});

router.post('/', async (req, res) => {
  const { project: projectId } = req.body;
  const title = String(req.body.title || '').trim();
  const description = String(req.body.description || '').trim();
  if (!title || !description || !projectId) {
    return res.status(400).json({ message: 'Title, description and project are required' });
  }
  if (!mongoose.isValidObjectId(projectId)) return res.status(400).json({ message: 'Invalid project identifier' });
  const project = await accessibleProject(projectId, req.user._id);
  if (!project) return res.status(403).json({ message: 'You are not a member of this project' });
  const assignee = await validateAssignee(req.body.assignee, project, res);
  if (assignee === undefined) return;
  const priority = req.body.priority || 'Medium';
  if (!priorities.includes(priority)) return res.status(400).json({ message: 'Invalid priority' });

  const bug = await Bug.create({
    title, description, project: project._id,
    stepsToReproduce: req.body.stepsToReproduce,
    expectedResult: req.body.expectedResult,
    actualResult: req.body.actualResult,
    priority, assignee: assignee || null, reporter: req.user._id,
    history: [{ action: 'Bug created', actor: req.user._id, to: 'Open' }],
  });
  res.status(201).json(await populateBug(Bug.findById(bug._id)));
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid bug identifier' });
  const bug = await populateBug(Bug.findById(req.params.id));
  if (!bug) return res.status(404).json({ message: 'Bug not found' });
  if (!bug.project || !await accessibleProject(bug.project._id, req.user._id)) {
    return res.status(403).json({ message: 'Access denied' });
  }
  res.json(bug);
});

router.patch('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid bug identifier' });
  const bug = await Bug.findById(req.params.id);
  if (!bug) return res.status(404).json({ message: 'Bug not found' });
  const project = await accessibleProject(bug.project, req.user._id);
  if (!project) return res.status(403).json({ message: 'Access denied' });

  if (req.body.status !== undefined && !statuses.includes(req.body.status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  if (req.body.priority !== undefined && !priorities.includes(req.body.priority)) {
    return res.status(400).json({ message: 'Invalid priority' });
  }
  let assignee;
  if (req.body.assignee !== undefined) {
    assignee = await validateAssignee(req.body.assignee, project, res);
    if (assignee === undefined) return;
  }

  const fields = ['title', 'description', 'stepsToReproduce', 'expectedResult', 'actualResult', 'priority', 'status'];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      const value = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
      const oldValue = String(bug[field] ?? '');
      if (oldValue !== String(value ?? '')) {
        bug[field] = value;
        bug.history.push({ action: `${field} updated`, from: oldValue, to: String(value ?? ''), actor: req.user._id });
      }
    }
  }
  if (req.body.assignee !== undefined) {
    const nextAssignee = assignee || null;
    const oldAssignee = bug.assignee ? String(bug.assignee) : '';
    const newAssignee = nextAssignee ? String(nextAssignee) : '';
    if (oldAssignee !== newAssignee) {
      bug.assignee = nextAssignee;
      bug.history.push({ action: 'assignee updated', from: oldAssignee, to: newAssignee, actor: req.user._id });
    }
  }
  await bug.save();
  res.json(await populateBug(Bug.findById(bug._id)));
});

router.post('/:id/comments', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid bug identifier' });
  const bug = await Bug.findById(req.params.id);
  if (!bug) return res.status(404).json({ message: 'Bug not found' });
  if (!await accessibleProject(bug.project, req.user._id)) return res.status(403).json({ message: 'Access denied' });
  const body = String(req.body.body || '').trim();
  if (!body) return res.status(400).json({ message: 'Comment cannot be empty' });
  if (body.length > 1000) return res.status(400).json({ message: 'Comment must be 1000 characters or fewer' });
  bug.comments.push({ body, author: req.user._id });
  bug.history.push({ action: 'Comment added', actor: req.user._id });
  await bug.save();
  res.status(201).json(await populateBug(Bug.findById(bug._id)));
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid bug identifier' });
  const bug = await Bug.findById(req.params.id);
  if (!bug) return res.status(404).json({ message: 'Bug not found' });
  const project = await Project.findById(bug.project);
  const isOwner = project?.owner.equals(req.user._id);
  const isReporter = bug.reporter.equals(req.user._id);
  if (!project || (!isOwner && !isReporter)) {
    return res.status(403).json({ message: 'Only the project owner or reporter can delete this bug' });
  }
  await bug.deleteOne();
  res.json({ message: 'Bug deleted' });
});

export default router;
