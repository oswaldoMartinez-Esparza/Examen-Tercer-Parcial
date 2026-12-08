import { DataTypes, type Model } from "sequelize"
import sequelizeConnection from "../conf/sequelize.connection.ts"

const sequelize = sequelizeConnection.getSequelize()

export interface IOffer extends Model {
    id: number
    name: string
    code: string
    discountPercentage: number
    isUsed: boolean
}

const Offer = sequelize.define<IOffer>(
    "Offer",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull: false,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: { len: [1, 255] },
        },
        code: {
            type: DataTypes.STRING(6),
            allowNull: false,
            unique: true,
            validate: { is: /^\d{6}$/ },
        },
        discountPercentage: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validate: { isInt: true, min: 1, max: 100 },
        },
        isUsed: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
    },
    { timestamps: true },
)

export default Offer
