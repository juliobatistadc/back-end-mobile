import { DataTypes, Model } from "sequelize";
import sequelize from "../sequelize.js"

class ExerciseLoad extends Model { }

ExerciseLoad.init(
    {
        weight: {
            type: DataTypes.DOUBLE(6,2),
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'exercise-load',
    },
);

export default ExerciseLoad