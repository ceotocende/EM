export const config = {
    secret: "SECRET_KEY_RANDOM"
}

export interface AuthenticatedRequest extends Request {
    user?: any; 
}