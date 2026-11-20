import AlimentConsumed from "./AlimentConsumedModel.js";
import Measure from "./MeasureModel.js"
import Aliment from "./AlimentModel.js";
import User from "./UserModel.js"

User.belongsToMany(Measure, {through: "measure_user"});
Measure.belongsToMany(User, {through: "measure_user"});

User.belongsToMany(Aliment, {through: AlimentConsumed, foreignKey: "user_id"});
Aliment.belongsToMany(User, {through: AlimentConsumed, foreignKey: "aliment_id"});
User.hasMany(AlimentConsumed, {foreignKey: "user_id"});
AlimentConsumed.belongsTo(User, {foreignKey: "user_id"});
Aliment.hasMany(AlimentConsumed, {foreignKey: "aliment_id"});
AlimentConsumed.belongsTo(Aliment, {foreignKey: "aliment_id"});

export {
    AlimentConsumed,
    Measure,
    Aliment,
    User,
}