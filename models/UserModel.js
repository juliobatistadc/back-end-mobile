import { DataTypes, Model } from "sequelize";
import sequelize from "../sequelize.js"
import bcrypt from "bcrypt";

class User extends Model { }

User.init(
    {
        firstName: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        lastName: {
            type: DataTypes.STRING(100),
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        password: {
            type: DataTypes.STRING(150),
            allowNull: false
        }
    },
    {
        sequelize,
        modelName: 'user',
        indexes: [
            {
                unique: true,
                fields: ['email']
            }
        ]
    },
);

User.addHook('beforeCreate', async (user, options) => {
    user.dataValues.password = await bcrypt.hash(user.dataValues.password, 10);
});

export default User