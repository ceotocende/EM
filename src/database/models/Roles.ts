import { Model, Optional, STRING } from "sequelize";
import sequelize from "../setupSequelize";

interface RolesAttributes {
    RoleName: string,
}

interface RolesCreateAt extends Optional<RolesAttributes, 'RoleName'> { };

export class Roles extends Model<RolesAttributes, RolesCreateAt> implements RolesAttributes {
    public RoleName!: string;
}

Roles.init({
    RoleName: {
        type: STRING,
        allowNull: false,
        unique: true
    }
},
{
    sequelize,
    tableName: 'Roles',
    createdAt: false,
    timestamps: false
})