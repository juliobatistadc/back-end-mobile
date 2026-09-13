import User from "./UserModel.js"
import Measure from "./MeasureModel.js"

Measure.User = Measure.belongsTo(User);
User.Measure = User.hasMany(Measure);

export { User, Measure }