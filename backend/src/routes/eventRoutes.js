import { Router } from 'express';
import { aggregateEvents, createEvent, listEvents, listFailedEvents } from '../controllers/eventController.js';

const router = Router();

router.post('/', createEvent);
router.get('/failed', listFailedEvents);
router.get('/aggregate', aggregateEvents);
router.get('/', listEvents);

export default router;

