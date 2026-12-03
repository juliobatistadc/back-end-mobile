import { DataTypes, Model } from "sequelize";
import sequelize from "../sequelize.js"

class ExerciseVideo extends Model { }

ExerciseVideo.init(
    {
        path: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'exercise_video',
    },
);

export default ExerciseVideo