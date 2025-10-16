import { Sequelize } from 'sequelize'

const sequelize = new Sequelize(`EffectiveMobile`, 'me', `password`, {
    host: 'localhost',
    dialect: 'sqlite',
    port: 5432,
    storage: 'database/database.db',
    benchmark: true,
    logging: console.log
})

export default sequelize;