import { Router } from 'express';
import mongoose from 'mongoose';
import Project from '../models/Project.js';
import User from '../models/User.js';
import Bug from '../models/Bug.js';
import auth from '../middleware/auth.js';

const router = Router();
router.use(auth);
const membershipFilter = (userId) => ({ $or: [{ owner: userId }, { members: userId }] });

router.get('/', async (req, res) => {
  const projects = await Project.find(membershipFilter(req.user._id))
    .populate('owner', 'name email')
    .populate('members', 'name email role')
    .sort({ updatedAt: -1 });
  res.json(projects);
});

router.post('/', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const description = String(req.body.description || '').trim();
  if (!name) return res.status(400).json({ message: 'Project name is required' });
  if (name.length > 80 || description.length > 500) {
    return res.status(400).json({ message: 'Project name or description is too long' });
  }
  const project = await Project.create({ name, description, owner: req.user._id, members: [req.user._id] });
  res.status(201).json(await project.populate('members', 'name email role'));
});

// Only return users who already share at least one project with the signed-in user.
router.get('/users/directory', async (req, res) => {
  let projects;
  if (req.query.project) {
    if (!mongoose.isValidObjectId(req.query.project)) return res.status(400).json({ message: 'Invalid project identifier' });
    const project = await Project.findOne({ _id: req.query.project, ...membershipFilter(req.user._id) }).select('owner members');
    if (!project) return res.status(403).json({ message: 'You do not have access to this project' });
    projects = [project];
  } else {
    projects = await Project.find(membershipFilter(req.user._id)).select('owner members');
  }
  const ids = new Set();
  for (const project of projects) {
    ids.add(String(project.owner));
    for (const memberId of project.members) ids.add(String(memberId));
  }
  ids.delete(String(req.user._id));
  const users = await User.find({ _id: { $in: [...ids] } }).select('name email role').sort({ name: 1 }).limit(100);
  res.json(users);
});

router.post('/:id/members', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid project identifier' });
  const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
  if (!project) return res.status(404).json({ message: 'Project not found or you are not the owner' });
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!email) return res.status(400).json({ message: 'Member email is required' });
  const member = await User.findOne({ email });
  if (!member) return res.status(404).json({ message: 'No user found with that email' });
  if (!project.members.some((id) => id.equals(member._id))) project.members.push(member._id);
  await project.save();
  res.json(await project.populate('members', 'name email role'));
});

router.get('/:id/summary', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid project identifier' });
  const project = await Project.findOne({ _id: req.params.id, ...membershipFilter(req.user._id) });
  if (!project) return res.status(404).json({ message: 'Project not found' });
  const bugs = await Bug.find({ project: project._id }).select('status priority createdAt updatedAt');
  res.json({
    total: bugs.length,
    open: bugs.filter((bug) => bug.status === 'Open').length,
    inProgress: bugs.filter((bug) => bug.status === 'In Progress').length,
    resolved: bugs.filter((bug) => ['Resolved', 'Closed'].includes(bug.status)).length,
    critical: bugs.filter((bug) => bug.priority === 'Critical' && bug.status !== 'Closed').length,
    byStatus: ['Open', 'In Progress', 'Resolved', 'Closed'].map((status) => ({
      status, count: bugs.filter((bug) => bug.status === status).length,
    })),
    recent: bugs.filter((bug) => Date.now() - bug.createdAt.getTime() < 7 * 86400000).length,
  });
});

export default router;
