import { DataTypes, Model } from "sequelize";
import sequelize from "../sequelize.js"

class AlimentConsumed extends Model { }

AlimentConsumed.init(
    {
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