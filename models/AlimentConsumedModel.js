import { DataTypes, Model } from "sequelize";
import sequelize from "../sequelize.js"

class AlimentConsumed extends Model { }

AlimentConsumed.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        portion: {
            type: DataTypes.FLOAT(6, 2),
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'aliment_consumed',
    },
);

export default AlimentConsumed