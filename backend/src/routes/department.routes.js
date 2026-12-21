import express from 'express';

import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorizeRoles.js';

import {
    getAllDepartments,
    getDepartmentDetails,
    createNewDepartment,
    updateDepartmentDetails,
    updateDepartmentStatus,
} from '../controllers/department.controller.js';

const router = express.Router();

router.use(authenticate, authorizeRoles("ADMIN"));

router.get('/', getAllDepartments);

router.get('/:id', getDepartmentDetails);

router.post('/', createNewDepartment);

router.put('/:id', updateDepartmentDetails);

router.patch('/:id/status', updateDepartmentStatus);

export default router;