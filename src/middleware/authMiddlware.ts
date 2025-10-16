import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config"

interface AuthenticatedRequest extends Request {
    user?: any; 
}

export default function AuthMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    if (req.method === "OPTIONS") {
        next()
    }

    try {
        const token = req.headers.authorization?.split(" ")[1]
        if (!token) {
            return res.status(403).json({ message: "Пользователь не авторизован" })
        }
        const decoderData = jwt.verify(token, config.secret)
        req.user = decoderData;
        next()
    } catch (err) {
        console.log(err)
        return res.status(403).json({ message: "Пользователь не авторизован" })
    }
}