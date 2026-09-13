import { DataTypes, Model } from "sequelize";
import sequelize from "../sequelize.js"

class Measures extends Model { }

Measures.init(
    {
        leftArm: {
            type: DataTypes.DOUBLE(5, 2),
            allowNull: true
        },
        rightArm: {
            type: DataTypes.DOUBLE(5, 2),
            allowNull: true
        },
        leftForearm: {
            type: DataTypes.DOUBLE(5, 2),
            allowNull: true
        },
        rightForearm: {
            type: DataTypes.DOUBLE(5, 2),
            allowNull: true
        },
        chest: {
            type: DataTypes.DOUBLE(5, 2),
            allowNull: true
        },
        abdomen: {
            type: DataTypes.DOUBLE(5, 2),
            allowNull: true
        },
        hip: {
            type: DataTypes.DOUBLE(5, 2),
            allowNull: true
        },
        leftThigh: {
            type: DataTypes.DOUBLE(5, 2),
            allowNull: true
        },
        rightThigh: {
            type: DataTypes.DOUBLE(5, 2),
            allowNull: true
        },
        leftCalf: {
            type: DataTypes.DOUBLE(5, 2),
            allowNull: true
        },
        rightCalf: {
            type: DataTypes.DOUBLE(5, 2),
            allowNull: true
        }
    },
    {
        sequelize,
        modelName: 'Measures',
    },
);

export default Measures