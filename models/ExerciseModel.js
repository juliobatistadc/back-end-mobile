import { DataTypes, Model } from "sequelize";
import sequelize from "../sequelize.js"

class Exercise extends Model { }

Exercise.init(
    {
        name: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'exercise',
        indexes: [
            {
                unique: true,
                fields: ['name']
            }
        ]
    },
);

export default Exercise