import type { Request, Response } from "express"
import { UniqueConstraintError } from "sequelize"
import { Offer } from "../models/index.ts"
import type { IOffer } from "../models/Offer.ts"
import { generateSixDigitCode } from "../utils/generateCode.util.ts"

export type CodeGenerator = () => string

const MAX_CODE_ATTEMPTS = 5

function toOfferResponse(offer: IOffer) {
  return {
    id: offer.id,
    name: offer.name,
    code: offer.code,
    discountPercentage: offer.discountPercentage,
    isUsed: offer.isUsed,
  }
}

export class OfferController {
  private readonly generateCode: CodeGenerator

  constructor(generateCode: CodeGenerator = generateSixDigitCode) {
    this.generateCode = generateCode
  }

  public createOffer = async (req: Request, res: Response) => {
    try {
      const { name, discountPercentage } = req.body

      for (let attempt = 1; attempt <= MAX_CODE_ATTEMPTS; attempt++) {
        try {
          const offer = await Offer.create({
            name,
            code: this.generateCode(),
            discountPercentage,
            isUsed: false,
          })
          return res.status(201).json(toOfferResponse(offer))
        } catch (er) {
          if (er instanceof UniqueConstraintError && attempt < MAX_CODE_ATTEMPTS) {
            console.log("internal server error" + er)
            continue
          }
          throw er
        }
      }
    } catch (er) {
      console.log("internal server error" + er)
      if (er instanceof UniqueConstraintError) {
        return res.status(409).json({ message: "could not generate a unique code, try again" })
      }
      return res.status(500).json({ message: "internal server error" })
    }
  }

  public getOffers = async (_req: Request, res: Response) => {
    try {
      const offers = await Offer.findAll({
        where: { isUsed: false },
        attributes: ["id", "name", "code", "discountPercentage", "isUsed"],
        order: [["id", "ASC"]],
      })
      return res.status(200).json(offers.map(toOfferResponse))
    } catch (er) {
      console.log("internal server error" + er)
      return res.status(500).json({ message: "internal server error" })
    }
  }
}
