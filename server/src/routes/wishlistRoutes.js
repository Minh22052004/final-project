import { Router } from 'express';
import { getWishlist, toggleWishlist } from '../controllers/wishlistController.js';
import { protect, checkPermission } from '../middlewares/authMiddleware.js';

const router = Router();

// Khớp 1:1 với Permission Matrix: chỉ Khách hàng (customer) mới dùng được wishlist
router.use(protect, checkPermission('wishlist:manage'));

router.get('/', getWishlist);
router.post('/:vehicleId/toggle', toggleWishlist);

export default router;