import { Request, Response } from "express"
import { Roles } from "../database/models/Roles"
import { Users } from "../database/models/Users";
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { validationResult } from "express-validator";
import { config } from "../config"

interface AuthenticatedRequest extends Request {
    user?: {
        id: number;
        roles: string;
    };
}

function generateAccessToken(id: number, roles: string): string {
    const payload = {
        id,
        roles
    }

    return jwt.sign(payload, config.secret, { expiresIn: "24h" });
}

export default class AuthController {
    async Registration(req: Request, res: Response) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ message: "Ошибка при регистрации", errors })
            }
            const { email, password } = req.body;
            const canditate = await Users.findOne({ where: { Email: email } });
            if (canditate) {
                return res.status(400).json({ message: 'Пользователь с таким email уже существует' })
            }
            if (!email) return;
            const hashPassword = bcrypt.hashSync(password, 7)

            const roleUser = await Roles.findOne({ where: { RoleName: 'user' } });

            if (!roleUser) return res.status(400).json({ message: 'Произошла ошибка с ролями' })

            const user = await Users.create({
                Email: email,
                Password: hashPassword,
                Role: roleUser.RoleName
            })

            await user.save();

            return res.status(200).json({ message: 'Пользователь успешно зарегистрирован' })
        } catch (err) {
            console.log(err)
            res.status(400).json({ message: 'Singup error' })
        }
    }

    async Login(req: Request, res: Response) {
    try {
        const { email, password } = req.body;
        const user = await Users.findOne({ where: { Email: email } });
        if (!user) {
            return res.status(400).json({ message: 'Пользователя с таким email не существует' })
        }
        
        if (user.StateUser) {
            return res.status(400).json({ message: 'Ваш аккаунт заблокирован. Обратитесь к администратору.' })
        }
        
        const validatPassword = bcrypt.compareSync(password, user.Password)
        if (!validatPassword) {
            return res.status(400).json({ message: 'Введен неверный пароль' })
        }
        const token = generateAccessToken(user.UserID, user.Role!)
        return res.json({ token })
    } catch (err) {
        console.log(err)
        res.status(400).json({ message: 'Login error' })
    }
}

    async getUsers(req: Request, res: Response): Promise<void> {
        try {
            const users = await Users.findAll()
            res.json(users)
        } catch (err) {
            console.log(err)
            res.status(400).json({ message: 'Error' })
        }
    }

    async getUserById(req: Request, res: Response) {
    try {
        const userId = parseInt(req.params.id);
        const currentUser = (req as any).user; // Из middleware
        
        if (currentUser.roles !== 'admin' && currentUser.id !== userId) {
            return res.status(403).json({ message: 'Доступ запрещен' });
        }
        
        const user = await Users.findByPk(userId);
        if (!user) {
            return res.status(404).json({ message: 'Пользователь не найден' });
        }
        
        res.json(user);
    } catch (err) {
        console.log(err);
        res.status(400).json({ message: 'Error' });
    }
    }

    async blockUser(req: Request, res: Response) {
        try {
            const userId = parseInt(req.params.id);
            const { blocked } = req.body;

            const user = await Users.findByPk(userId);
            if (!user) {
                return res.status(404).json({ message: 'Пользователь не найден' });
            }

            user.StateUser = blocked;
            await user.save();

            res.json({
                message: `Пользователь ${blocked ? 'заблокирован' : 'разблокирован'}`,
                user
            });
        } catch (err) {
            console.log(err);
            res.status(400).json({ message: 'Error' });
        }
    }
    async toggleBlockUser(req: Request, res: Response) {
    try {
        const userId = parseInt(req.params.id);
        const currentUser = (req as any).user;
        
        if (currentUser.roles !== 'admin') {
            return res.status(403).json({ message: 'Доступ запрещен' });
        }
        
        const user = await Users.findByPk(userId);
        if (!user) {
            return res.status(404).json({ message: 'Пользователь не найден' });
        }
        
        if (user.UserID === currentUser.id) {
            return res.status(400).json({ message: 'Нельзя заблокировать свой аккаунт' });
        }
        
        user.StateUser = !user.StateUser;
        await user.save();
        
        res.json({ 
            message: `Пользователь ${user.StateUser ? 'заблокирован' : 'разблокирован'}`,
            user 
        });
    } catch (err) {
        console.log(err);
        res.status(400).json({ message: 'Error' });
    }
    }
async selfBlock(req: AuthenticatedRequest, res: Response) {
    try {
        const currentUser = req.user;
        
        console.log('Блокировка аккаунта для пользователя:', currentUser!.id);
        
        const user = await Users.findByPk(currentUser!.id);
        if (!user) {
            return res.status(404).json({ message: 'Пользователь не найден' });
        }
        
        user.StateUser = true;
        await user.save();
        
        console.log('Аккаунт успешно заблокирован для пользователя:', user.UserID);
        
        res.json({ 
            message: 'Аккаунт успешно заблокирован',
            user 
        });
    } catch (err) {
        console.log('Ошибка при блокировке аккаунта:', err);
        res.status(400).json({ message: 'Ошибка при блокировке аккаунта' });
    }
}


}