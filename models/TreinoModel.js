import { DataTypes, Model } from "sequelize";
import sequelize from "../sequelize.js"

class Treino extends Model { }

Treino.init(
    {
        name: {
            type: DataTypes.STRING(20),
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'treino',
    },
);

export default Treino