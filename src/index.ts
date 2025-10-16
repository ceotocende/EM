import { Users } from "./database/models/Users";
import sequelize from "./database/setupSequelize";
import express from 'express'
import router from "./routers/authRouter";
import { Roles } from "./database/models/Roles";

class Server {
    private app: express.Application
    private readonly PORT = process.env.PORT || 5000;

    constructor() {
        this.app = express();
        this.Start();
        this.DataBaseSync();
        this.app.use(express.json());
        this.app.use('/auth', router)
        this.app.use(express.static('./src/public')); 
    }
    private async Start() {
        try {
            this.app.listen(this.PORT, () => console.log(`Сервер запущен на порте ${this.PORT}`))
        } catch (err) {
            console.log("Возникла ошибка: " + err)
        }
    }
    private async DataBaseSync() {
        try {
            await sequelize.authenticate()
            console.log('Соединение с базой данных установленно');
            
            await sequelize.sync()
            await Users.sync()
            await Roles.sync();
            console.log('База данных с таблицей синхронизованы')
        } catch(err) {
            console.log("Возникла ошибка: " + err)
        }
    }
}

new Server