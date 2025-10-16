// authRouter.ts - добавить этот маршрут
import { Router } from "express";
import AuthController from "../controller/authCountroller";
import { check } from "express-validator"
import AuthMiddleware from "../middleware/authMiddlware"
import RoleMiddlware from "../middleware/roleMiddlware";

const router = Router();

router.post('/signup', [
    check("email", "Поле email не может быть пустым").notEmpty(),
    check("password", "Пароль должен быть длинее 6 символов").isLength({ min: 6 })
], new AuthController().Registration);
router.post('/login', new AuthController().Login);
router.get('/users', RoleMiddlware(['admin']), new AuthController().getUsers);
router.get('/user/:id', AuthMiddleware, new AuthController().getUserById);
router.patch('/user/:id/toggle-block', AuthMiddleware, RoleMiddlware(['admin']), new AuthController().toggleBlockUser);
router.patch('/user/:id/block', AuthMiddleware, RoleMiddlware(['admin']), new AuthController().blockUser);
router.patch('/user/self/block', AuthMiddleware, new AuthController().selfBlock);

export default router;