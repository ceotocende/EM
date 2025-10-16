import { BOOLEAN, DATE, INTEGER, Model, Optional, STRING } from "sequelize";
import sequelize from "../setupSequelize";

interface UsersAttributes {
    UserID: number,
    FIO?: string,
    BirthdayDate?: Date,
    Email: string,
    Password: string,
    StateUser?: boolean
    Role?: string,
}

interface UsersCreateAt extends Optional<UsersAttributes, 'UserID'> { };

export class Users extends Model<UsersAttributes, UsersCreateAt> implements UsersAttributes {
    public UserID!: number;
    public FIO?: string;
    public BirthdayDate?: Date;
    public Email!: string;
    public Password!: string;
    public StateUser?: boolean;
    public Role?: string;
}

Users.init({
    UserID: {
        type: INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    FIO: {
        type: STRING,
        allowNull: true,
    },
    BirthdayDate: {
        type: DATE,
        allowNull: true,
    },
    Email: {
        type: STRING,
        allowNull: false
    },
    Password: {
        type: STRING,
        allowNull: false
    },
    Role: {
        type: STRING,
        allowNull: false,
        defaultValue: 'user'
    },
    StateUser: {
        type: BOOLEAN,
        defaultValue: false
    }
},
    {
        sequelize,
        tableName: 'users',
        createdAt: false,
        timestamps: false
    })