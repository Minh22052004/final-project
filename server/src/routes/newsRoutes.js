import { Router } from 'express';
import {
  getNewsList,
  getNewsDetail,
  createNews,
  updateNews,
  deleteNews,
} from '../controllers/newsController.js';
import { protect, checkPermission } from '../middlewares/authMiddleware.js';
import validate from '../middlewares/validate.js';
import { createNewsSchema, updateNewsSchema } from '../validators/newsValidator.js';

const router = Router();

router.get('/', getNewsList);
router.get('/:idOrSlug', getNewsDetail);

// Admin only (news:manage theo Permission Matrix)
router.post('/', protect, checkPermission('news:manage'), validate(createNewsSchema), createNews);
router.patch('/:id', protect, checkPermission('news:manage'), validate(updateNewsSchema), updateNews);
router.delete('/:id', protect, checkPermission('news:manage'), deleteNews);

export default router;