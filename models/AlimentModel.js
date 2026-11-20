import { DataTypes, Model } from "sequelize";
import sequelize from "../sequelize.js"

class Aliment extends Model { }

Aliment.init(
    {
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        portion: {
            type: DataTypes.INTEGER(3),
        },
        protein: {
            type: DataTypes.DECIMAL(5, 2),
            default: 0.0,
        },
        carb: {
            type: DataTypes.DECIMAL(5, 2),
            default: 0.0,
        },
        fat: {
            type: DataTypes.DECIMAL(5, 2),
            default: 0.0,
        },
        calories: {
            type: DataTypes.DECIMAL(8, 2),
        }
    },
    {
        sequelize,
        modelName: 'aliment',
    },
);

Aliment.beforeCreate((aliment) => {
    const portions = aliment.portion / 100;
    const proteinPerPortion = aliment.protein / portions;
    const carbPerPortion = aliment.carb / portions;
    const fatPerPortion = aliment.fat / portions;

    aliment.portion = 100;
    aliment.protein = proteinPerPortion;
    aliment.carb = carbPerPortion;
    aliment.fat = fatPerPortion;

    const proteinCalories = proteinPerPortion * 4;
    const carbCalories = carbPerPortion * 4;
    const fatCalories =  fatPerPortion * 9;

    aliment.calories = proteinCalories + carbCalories + fatCalories;
})

export default Aliment