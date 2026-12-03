import AlimentConsumed from "./AlimentConsumedModel.js";
import ExerciseVideo from "./ExerciseVideoModel.js";
import ExerciseLoad from "./ExerciseLoadModel.js";
import Exercise from "./exerciseModel.js";
import Measure from "./MeasureModel.js";
import Aliment from "./AlimentModel.js";
import Treino from "./TreinoModel.js";
import User from "./UserModel.js";

User.belongsToMany(Measure, {through: "measure_user"});
Measure.belongsToMany(User, {through: "measure_user"});

Exercise.hasMany(ExerciseLoad);
Exercise.hasMany(ExerciseVideo);
Treino.hasMany(Exercise);
User.hasMany(Treino);

User.belongsToMany(Aliment, {through: AlimentConsumed, foreignKey: "user_id"});
Aliment.belongsToMany(User, {through: AlimentConsumed, foreignKey: "aliment_id"});
User.hasMany(AlimentConsumed, {foreignKey: "user_id"});
AlimentConsumed.belongsTo(User, {foreignKey: "user_id"});
Aliment.hasMany(AlimentConsumed, {foreignKey: "aliment_id"});
AlimentConsumed.belongsTo(Aliment, {foreignKey: "aliment_id"});

export {
    AlimentConsumed,
    ExerciseVideo,
    ExerciseLoad,
    Exercise,
    Measure,
    Aliment,
    Treino,
    User,
}