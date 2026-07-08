const db = require("../models");
const sequelize = require('sequelize');
const Op = require('sequelize').Op;

class bspcFourReportHelper {
 
  //Helper function for conditions bsp 4
  static processData(bsp2, bsp3, seed_proceesing_register, intake) {
    return bsp2.map((record) => {
      // let filterCondition = (item) =>
      //   item.variety_code === record.variety_code &&
      //   item.variety_code_line === record.variety_code_line

      const filterCondition = (item) =>
          item.variety_code === record.variety_code &&
          (
              !record.variety_code_line ||
              item.variety_code_line === record.variety_code_line
          );

      let matchSeedProcessing = seed_proceesing_register.find(filterCondition);
      if (matchSeedProcessing) {
        return {
          ...record,
          letest: "spr",
          total_processed_qty: matchSeedProcessing.total_processed_qty,
        };
      }
      let intakeData = intake.find(filterCondition);
      if (intakeData) {
        return {
          ...record,
          letest: "intake",
          total_processed_qty: intakeData.raw_seed_produced,
        };
      }
      let matchBsp3 = bsp3.find(filterCondition);
      if (matchBsp3) {
        return {
          ...record,
          letest: "bsp3",
          total_processed_qty: matchBsp3.estimated_production,
        };
      }
      return {
        ...record,
        letest: "bsp2",
        total_processed_qty: record.expected_production
      };
    });
  }

  static getSeedProcess = async (filterData2, userId) => {
    return db.seedProcessingRegister.findAll({
      where: {
        [Op.and]: filterData2 ? filterData2 : [],
        bspc_id: userId,
      },
      include: [
        { model: db.varietyModel, attributes: [] },
        { model: db.varietLineModel, attributes: [] },
      ],
      attributes: [
        [sequelize.col("seed_processing_register.variety_code_line"), "variety_code_line"],
        [sequelize.col("seed_processing_register.variety_code"), "variety_code"],
        [sequelize.col("m_variety_line.line_variety_name"), "line_variety_name"],
        [sequelize.col("m_crop_variety.variety_name"), "variety_name"],
      ],
      group: [
        [sequelize.col("seed_processing_register.variety_code_line"), "variety_code_line"],
        [sequelize.col("seed_processing_register.variety_code"), "variety_code"],
        [sequelize.col("m_crop_variety.variety_name"), "variety_name"],
        [sequelize.col("m_variety_line.line_variety_name"), "line_variety_name"],
      ],
      raw: true,
    });
  };

  static processDataV2(carryOver, bsp2, bsp3, seed_proceesing_register, intake) {
    return carryOver.map((record) => {
      const filterCondition = (item) =>
          item.variety_code === record.variety_code &&
          (
              !record.variety_line_code ||
              item.variety_code_line === record.variety_line_code
          );

      let matchSeedProcessing = seed_proceesing_register.find(filterCondition);
      if (matchSeedProcessing) {
        return {
          ...record,
          letest: "spr",
          total_processed_qty: matchSeedProcessing.total_processed_qty,
        };
      }
      let intakeData = intake.find(filterCondition);
      if (intakeData) {
        return {
          ...record,
          letest: "intake",
          total_processed_qty: intakeData.raw_seed_produced,
        };
      }
      let matchBsp3 = bsp3.find(filterCondition);
      if (matchBsp3) {
        return {
          ...record,
          letest: "bsp3",
          total_processed_qty: matchBsp3.estimated_production,
        };
      }
      let matchBsp2 = bsp3.find(filterCondition);
      if (matchBsp2) {
        return {
          ...record,
          letest: "bsp2",
          total_processed_qty: matchBsp2.expected_production,
        };
      }
      return {
        ...record,
        letest: "carry",
        total_processed_qty_carry: record.carry_over_qty
      };
    });
  }

  static getBreederSeedProduced = async (filterData2, userId, isFinalSubmittedCheck) => {
    return db.seedProcessingRegister.findAll({
      where: {
        [Op.and]: filterData2 ? filterData2 : [],
        bspc_id: userId,
        get_carry_over: { [Op.eq]: 1 },
        ...isFinalSubmittedCheck,
        action: 1,
      },
      include: [
        { model: db.varietyModel, attributes: [] },
        { 
          model: db.varietLineModel, 
          attributes: [],
          on: {
            '$seed_processing_register.variety_code_line$': { [Op.eq]: sequelize.col('m_variety_line.line_variety_code') },
            '$seed_processing_register.variety_code$': { [Op.eq]: sequelize.col('m_variety_line.variety_code') },
          }
         },
      ],
      attributes: [
        [sequelize.col("seed_processing_register.variety_code_line"), "variety_code_line"],
        [sequelize.col("seed_processing_register.variety_code"), "variety_code"],
        [sequelize.col("m_variety_line.line_variety_name"), "line_variety_name"],
        [sequelize.col("m_crop_variety.variety_name"), "variety_name"],
        [sequelize.col("seed_processing_register.lot_no"), "lot_no"],
        [sequelize.literal("SUM(seed_processing_register.total_processed_qty)"), "total_processed_qty"],
      ],
      group: [
        [sequelize.col("seed_processing_register.variety_code_line"), "variety_code_line"],
        [sequelize.col("seed_processing_register.variety_code"), "variety_code"],
        [sequelize.col("m_crop_variety.variety_name"), "variety_name"],
        [sequelize.col("m_variety_line.line_variety_name"), "line_variety_name"],
        [sequelize.col("seed_processing_register.lot_no"), "lot_no"],
      ],
      raw: true,
    });
  };

  static getBreederSeedProducedTotal = async (filterData2, userId, isFinalSubmittedCheck) => {
    return db.seedProcessingRegister.findAll({
      where: {
        [Op.and]: filterData2 ? filterData2 : [],
        bspc_id: userId,
        get_carry_over: { [Op.eq]: 1 },
        action: 2,
        ...isFinalSubmittedCheck,
      },
      include: [
        { model: db.varietyModel, attributes: [] },
        { 
          model: db.varietLineModel, 
          attributes: [] ,
          on: {
            '$seed_processing_register.variety_code_line$': { [Op.eq]: sequelize.col('m_variety_line.line_variety_code') },
            '$seed_processing_register.variety_code$': { [Op.eq]: sequelize.col('m_variety_line.variety_code') },
          }
        },
      ],
      attributes: [
        [sequelize.col("seed_processing_register.variety_code_line"), "variety_code_line"],
        [sequelize.col("seed_processing_register.variety_code"), "variety_code"],
        [sequelize.col("m_variety_line.line_variety_name"), "line_variety_name"],
        [sequelize.col("m_crop_variety.variety_name"), "variety_name"],
        [sequelize.col("seed_processing_register.lot_no"), "lot_no"],
        [sequelize.literal("SUM(seed_processing_register.recover_qty)"), "recover_qty"],
      ],
      group: [
        [sequelize.col("seed_processing_register.variety_code_line"), "variety_code_line"],
        [sequelize.col("seed_processing_register.variety_code"), "variety_code"],
        [sequelize.col("m_crop_variety.variety_name"), "variety_name"],
        [sequelize.col("m_variety_line.line_variety_name"), "line_variety_name"],
        [sequelize.col("seed_processing_register.lot_no"), "lot_no"],
      ],
      raw: true,
    });
  };

  static getAvailabilityOfBreederSeed = async (filterData2, userId) => {
    return db.availabilityOfBreederSeedModel.findAll({
      where: {
        [Op.and]: filterData2 ? filterData2 : [],
        user_id: userId,
      },
      attributes: [
        [sequelize.col("availability_of_breeder_seed.variety_line_code"), "variety_code_line"],
        [sequelize.col("availability_of_breeder_seed.variety_code"), "variety_code"],
        [sequelize.col("availability_of_breeder_seed.save_as_draft"), "save_as_draft"],
        [sequelize.col("availability_of_breeder_seed.allocate_qty"), "allocate_qty"],
        [sequelize.col("availability_of_breeder_seed.is_final_submit"), "is_final_submit"],
        [sequelize.col("availability_of_breeder_seed.id"), "avialability_id"],
        [sequelize.col("availability_of_breeder_seed.bsp2_qty"), "bsp2_qty"],
        [sequelize.col("availability_of_breeder_seed.bsp2_per_qty"), "bsp2_per_qty"],
        [sequelize.col("availability_of_breeder_seed.bsp3_qty"), "bsp3_qty"],
        [sequelize.col("availability_of_breeder_seed.breeder_see_qty"), "breeder_see_qty"],
        [sequelize.col("availability_of_breeder_seed.total_breeder_seed_qty"), "total_breeder_seed_qty"],
        [sequelize.col("availability_of_breeder_seed.bsp3_per_qty"), "bsp3_per_qty"],
        [sequelize.col("availability_of_breeder_seed.intake_vrfictn_qty"), "intake_vrfictn_qty"],
        [sequelize.col("availability_of_breeder_seed.intake_vrfictn__pr_qty"), "intake_vrfictn__pr_qty"],
        [sequelize.col("availability_of_breeder_seed.check_status"), "check_status"],
      ],
      raw: true,
    });
  };

  static getIsSubmittedCheck = async (search, userId) => {
    return db.seedProcessingRegister.findAll({
      where: {
        year: search.year,
        season: search.season,
        crop_code: search.crop_code,
        is_bsp_4_submitted: 1,
        bspc_id: userId,
      },
    });
  };

  static getCarryOverExistCheck = async (search, userId) => {
    return db.seedProcessingRegister.findAll({
      where: {
        year: search.year,
        season: search.season,
        crop_code: search.crop_code,
        get_carry_over: 2,
        action: 1,
        bspc_id: userId,
      },
    });
  };

  static getCarryOverExistCheckV2 = async (search, userId) => {
    return await db.carryOverSeedModel.findAll({
      subQuery: false,
      raw: true,

      attributes: [
        'crop_code',
        'variety_code',
        'variety_line_code',

        [
          sequelize.literal(`
          COALESCE(
            SUM(
              CASE 
                WHEN "carry_over_seed_details->stl"."status" = 'success'
                THEN (
                  SELECT COALESCE(SUM(
                    CASE
                      WHEN spr2.action = 1 THEN spr2.total_processed_qty
                      WHEN spr2.action = 3 THEN spr2.lot_qty
                      ELSE 0
                    END
                  ), 0)
                  FROM seed_processing_register spr2
                  WHERE 
                    spr2.year = "carry_over_seed"."year"
                    AND spr2.season = "carry_over_seed"."season"
                    AND spr2.crop_code = "carry_over_seed"."crop_code"
                    AND spr2.variety_code = "carry_over_seed"."variety_code"
                    AND spr2.lot_id = "carry_over_seed_details"."lot_id"
                    AND (
                      spr2.variety_code_line = "carry_over_seed"."variety_line_code"
                      OR "carry_over_seed"."variety_line_code" IS NULL
                      OR "carry_over_seed"."variety_line_code" = ''
                    )
                )
                ELSE 0
              END
            ), 0
          )
        `),
          'carry_over_qty'
        ],

        [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
        [sequelize.col('m_variety_line.line_variety_name'), 'line_variety_name'],
      ],

      include: [
        // ✅ indent block
        {
          model: db.directIndent,
          as: 'indent_of_breederseed_direct',
          attributes: [],
          required: false,
          on: {
            year: { [Op.eq]: sequelize.col('carry_over_seed.year') },
            season: { [Op.eq]: sequelize.col('carry_over_seed.season') },
            crop_code: { [Op.eq]: sequelize.col('carry_over_seed.crop_code') },
            variety_code: { [Op.eq]: sequelize.col('carry_over_seed.variety_code') },
            user_id: { [Op.eq]: sequelize.col('carry_over_seed.user_id') },
          },
          include: [
            {
              model: db.bspProforma1sModel,
              as: 'bsp_proforma_1s',
              attributes: [],
              required: false,
              on: {
                year: { [Op.eq]: sequelize.col('indent_of_breederseed_direct.year') },
                season: { [Op.eq]: sequelize.col('indent_of_breederseed_direct.season') },
                crop_code: { [Op.eq]: sequelize.col('indent_of_breederseed_direct.crop_code') },
                variety_code: { [Op.eq]: sequelize.col('indent_of_breederseed_direct.variety_code') },
              },
              include: [
                {
                  model: db.bspProforma1BspcsModel,
                  as: 'bsp_proforma_1_bspcs',
                  attributes: [],
                  required: false,
                  on: {
                    [Op.and]: [
                      sequelize.where(
                          sequelize.col('indent_of_breederseed_direct->bsp_proforma_1s.id'),
                          '=',
                          sequelize.col('indent_of_breederseed_direct->bsp_proforma_1s->bsp_proforma_1_bspcs.bspc_proforma_1_id')
                      ),
                      sequelize.where(
                          sequelize.col('indent_of_breederseed_direct.user_id'),
                          '=',
                          sequelize.col('indent_of_breederseed_direct->bsp_proforma_1s->bsp_proforma_1_bspcs.bspc_id')
                      ),
                    ]
                  }
                }
              ]
            }
          ]
        },

        // ✅ carry_over_seed_details + stl
        {
          model: db.carryOverSeedDetailsModel,
          as: 'carry_over_seed_details',
          attributes: [],
          required: false,

          include: [
            {
              model: db.stlReportStatusModel,
              as: 'stl',
              attributes: [],
              required: false,

              on: {
                [Op.and]: [
                  sequelize.where(sequelize.col('carry_over_seed_details->stl.year'), '=', sequelize.col('carry_over_seed.year')),
                  sequelize.where(sequelize.col('carry_over_seed_details->stl.season'), '=', sequelize.col('carry_over_seed.season')),
                  sequelize.where(sequelize.col('carry_over_seed_details->stl.crop_code'), '=', sequelize.col('carry_over_seed.crop_code')),
                  sequelize.where(sequelize.col('carry_over_seed_details->stl.variety_code'), '=', sequelize.col('carry_over_seed.variety_code')),

                  sequelize.where(
                      sequelize.col('carry_over_seed_details->stl.lot_id'),
                      '=',
                      sequelize.col('carry_over_seed_details.lot_id')
                  ),

                  {
                    [Op.or]: [
                      sequelize.where(
                          sequelize.col('carry_over_seed_details->stl.variety_code_line'),
                          '=',
                          sequelize.col('carry_over_seed.variety_line_code')
                      ),
                      sequelize.literal(`"carry_over_seed"."variety_line_code" IS NULL`),
                      sequelize.literal(`"carry_over_seed"."variety_line_code" = ''`)
                    ]
                  }
                ]
              }
            }
          ]
        },

        {
          model: db.varietyModel,
          as: 'm_crop_variety',
          attributes: [],
          required: false
        },

        {
          model: db.varietLineModel,
          as: 'm_variety_line',
          attributes: [],
          required: false,
          on: {
            line_variety_code: { [Op.eq]: sequelize.col('carry_over_seed.variety_line_code') },
            variety_code: { [Op.eq]: sequelize.col('carry_over_seed.variety_code') }
          }
        }
      ],

      where: {
        year: search.year,
        season: search.season,
        crop_code: search.crop_code,
        user_id: userId,

        [Op.and]: [
          sequelize.literal(`
          (
            "indent_of_breederseed_direct"."id" IS NULL
            OR (
              "indent_of_breederseed_direct->bsp_proforma_1s"."id" IS NOT NULL
              AND "indent_of_breederseed_direct->bsp_proforma_1s->bsp_proforma_1_bspcs"."id" IS NOT NULL
            )
          )
        `)
        ]
      },

      group: [
        sequelize.col('carry_over_seed.crop_code'),
        sequelize.col('carry_over_seed.variety_code'),
        sequelize.col('carry_over_seed.variety_line_code'),
        sequelize.col('m_crop_variety.variety_name'),
        sequelize.col('m_variety_line.line_variety_name')
      ]
    });
  };

  static getCarryOverExistCheckV3 = async (search, userId) => {
    const query = `
    WITH base_lots AS (
        SELECT DISTINCT
            cos.id,
            cos.crop_code,
            cos.variety_code,
            cos.variety_line_code,
            cos.year,
            cos.season,
            cos.user_id,
            cosd.lot_id,
            stl.status
        FROM carry_over_seed cos

        LEFT JOIN carry_over_seed_details cosd
            ON cos.id = cosd.carry_over_seed_id

        LEFT JOIN indent_of_breederseed_direct ibd
            ON ibd.year = cos.year
            AND ibd.season = cos.season
            AND ibd.crop_code = cos.crop_code
            AND ibd.variety_code = cos.variety_code
            AND ibd.user_id = cos.user_id

        LEFT JOIN bsp_proforma_1s bp1
            ON bp1.year = ibd.year
            AND bp1.season = ibd.season
            AND bp1.crop_code = ibd.crop_code
            AND bp1.variety_code = ibd.variety_code

        LEFT JOIN bsp_proforma_1_bspcs bp1b
            ON bp1.id = bp1b.bspc_proforma_1_id
            AND ibd.user_id = bp1b.bspc_id

        -- 🔥 IMPORTANT: no filtering on status here
        LEFT JOIN stl_report_status stl
            ON stl.year = cos.year
            AND stl.season = cos.season
            AND stl.crop_code = cos.crop_code
            AND stl.variety_code = cos.variety_code
            AND stl.lot_id = cosd.lot_id
            AND (
                stl.variety_code_line = cos.variety_line_code
                OR cos.variety_line_code IS NULL
                OR cos.variety_line_code = ''
            )

        WHERE
        (
            ibd.id IS NULL
            OR (
                bp1.id IS NOT NULL
                AND bp1b.id IS NOT NULL
            )
        )
        AND cos.year = :year
        AND cos.season = :season
        AND cos.crop_code = :crop_code
        AND cos.user_id = :userId
    ),

    spr_agg AS (
        SELECT 
            year,
            season,
            crop_code,
            variety_code,
            variety_code_line,
            lot_id,
            SUM(
                CASE 
                    WHEN action = 1 THEN total_processed_qty
                    WHEN action = 3 THEN lot_qty
                    ELSE 0
                END
            ) AS qty
        FROM seed_processing_register
        GROUP BY 
            year, season, crop_code, variety_code, variety_code_line, lot_id
    )

    SELECT
        bl.crop_code,
        bl.variety_code,
        bl.variety_line_code,

        -- ✅ CORE FIX: only sum spr.qty when stl.status = 'success'
        COALESCE(
            SUM(
                CASE 
                    WHEN bl.status = 'success' THEN spr.qty
                    ELSE 0
                END
            ), 0
        ) AS carry_over_qty,

        mcv.variety_name,
        mvl.line_variety_name

    FROM base_lots bl

    LEFT JOIN spr_agg spr
        ON spr.year = bl.year
        AND spr.season = bl.season
        AND spr.crop_code = bl.crop_code
        AND spr.variety_code = bl.variety_code
        AND spr.lot_id = bl.lot_id
        AND (
            spr.variety_code_line = bl.variety_line_code
            OR bl.variety_line_code IS NULL
            OR bl.variety_line_code = ''
        )

    INNER JOIN m_crop_varieties mcv
        ON bl.variety_code = mcv.variety_code

    LEFT JOIN m_variety_lines mvl
        ON mvl.line_variety_code = bl.variety_line_code
        AND mvl.variety_code = bl.variety_code

    GROUP BY
        bl.crop_code,
        bl.variety_code,
        bl.variety_line_code,
        mcv.variety_name,
        mvl.line_variety_name;
  `;

    return await db.sequelize.query(query, {
      replacements: {
        year: search.year,
        season: search.season,
        crop_code: search.crop_code,
        userId: userId
      },
      type: db.sequelize.QueryTypes.SELECT
    });
  };

  static getStlReportStatus = async (search, userId) => {
    return db.stlReportStatusModel.findAll({
      where: {
        year: search.year,
        season: search.season,
        crop_code: search.crop_code,
        user_id: userId,
      },
      raw: true,
    });
  };

  static getCarryOverData = async (search, userId) => {
    return db.carryOverSeedModel.findAll({
      where: {
        year: search.year,
        season: search.season,
        crop_code: search.crop_code,
        user_id: userId,
      },
      raw: true,
    });
  };

  static getBsp2DataCheck = async (search, userId) => {
    return db.bspPerformaBspTwo.findAll({
      include: [
        { model: db.varietyModel, attributes: [] },
        { 
          model: db.mVarietyLinesModel,
          attributes: [],
          on: {
            '$bsp_proforma_2s.variety_line_code$': { [Op.eq]: sequelize.col('m_variety_line.line_variety_code') },
            '$bsp_proforma_2s.variety_code$': { [Op.eq]: sequelize.col('m_variety_line.variety_code') },
          }
        },
      ],
      attributes: [
        [sequelize.col("bsp_proforma_2s.variety_line_code"), "variety_code_line"],
        [sequelize.col("bsp_proforma_2s.variety_code"), "variety_code"],
        [sequelize.col("m_variety_line.line_variety_name"), "line_variety_name"],
        [sequelize.col("m_crop_variety.variety_name"), "variety_name"],
        [sequelize.literal("SUM(bsp_proforma_2s.expected_production)"), "expected_production"],
      ],
      group: [
        [sequelize.col("bsp_proforma_2s.variety_line_code"), "variety_code_line"],
        [sequelize.col("bsp_proforma_2s.variety_code"), "variety_code"],
        [sequelize.col("m_crop_variety.variety_name"), "variety_name"],
        [sequelize.col("m_variety_line.line_variety_name"), "line_variety_name"],
      ],
      where: {
        year: search.year,
        season: search.season,
        crop_code: search.crop_code,
        user_id: userId,
      },
      raw: true,
    });
  };

  static getBsp3DataCheck = async (search, userId) => {
    return db.bspPerformaBspThree.findAll({
      include: [
        {
          required: true,
          model: db.bspPerformaBspTwo,
          attributes: [],
          where: {
            user_id: userId,
            is_inspected: true,
            id: [sequelize.col("bsp_proforma_3s.bsp_proforma_2_id")],
          },
          include: [
            { model: db.varietyModel, attributes: [] },
            { model: 
              db.mVarietyLinesModel, 
              attributes: [],
              on: {
                [Op.and]: [
                  sequelize.where(
                    sequelize.col("bsp_proforma_3s.variety_line_code"),
                    "=",
                    sequelize.col("bsp_proforma_2->m_variety_line.line_variety_code")
                  ),
                  sequelize.where(
                    sequelize.col("bsp_proforma_3s.variety_code"),
                    "=",
                    sequelize.col("bsp_proforma_2->m_variety_line.variety_code")
                  )
                ]
              }
             },
          ],
        },
      ],
      attributes: [
        [sequelize.col("bsp_proforma_3s.variety_line_code"), "variety_code_line"],
        [sequelize.col("bsp_proforma_3s.variety_code"), "variety_code"],
        [sequelize.col("bsp_proforma_2->m_variety_line.line_variety_name"), "line_variety_name"],
        [sequelize.col("bsp_proforma_2->m_crop_variety.variety_name"), "variety_name"],
        [sequelize.literal("SUM(bsp_proforma_3s.estimated_production)"), "estimated_production"],
      ],
      group: [
        [sequelize.col("bsp_proforma_3s.variety_line_code"), "variety_code_line"],
        [sequelize.col("bsp_proforma_3s.variety_code"), "variety_code"],
        [sequelize.col("bsp_proforma_2->m_crop_variety.variety_name"), "variety_name"],
        [sequelize.col("bsp_proforma_2->m_variety_line.line_variety_name"), "line_variety_name"],
      ],
      where: {
        year: search.year,
        season: search.season,
        crop_code: search.crop_code,
        report: { [Op.notILike]: "Re-monitoring after 15 days" },
      },
      raw: true,
    });
  };

  static getIntakeDataCheck = async (search, userId) => {
    return db.investHarvestingModel.findAll({
      include: [
        { model: db.varietyModel, attributes: [] },
        { 
          model: db.mVarietyLinesModel, 
          attributes: [],
          on: {
            '$invest_harvesting.variety_line_code$': { [Op.eq]: sequelize.col('m_variety_line.line_variety_code') },
            '$invest_harvesting.variety_code$': { [Op.eq]: sequelize.col('m_variety_line.variety_code') },
          },
        },
        {
          model: db.investVerifyModel,
          required:true,
           include: [
              {
                model: db.userModel,
                attributes: []
              }
            ],
          attributes: []
        },
      ],
      attributes: [
        [sequelize.col("invest_harvesting.variety_line_code"), "variety_code_line"],
        [sequelize.col("invest_harvesting.variety_code"), "variety_code"],
        [sequelize.col("m_variety_line.line_variety_name"), "line_variety_name"],
        [sequelize.col("m_crop_variety.variety_name"), "variety_name"],
        [sequelize.literal("SUM(invest_verification.qty_recieved)"), "raw_seed_produced"],
        // [sequelize.literal("SUM(invest_harvesting.raw_seed_produced)"), "raw_seed_produced"],
      ],
      group: [
        [sequelize.col("invest_harvesting.variety_line_code"), "variety_code_line"],
        [sequelize.col("invest_harvesting.variety_code"), "variety_code"],
        [sequelize.col("m_variety_line.line_variety_name"), "line_variety_name"],
        [sequelize.col("m_crop_variety.variety_name"), "variety_name"],
      ],
      where: {
        year: search.year,
        season: search.season,
        crop_code: search.crop_code,
        user_id: userId,
        check_status: { [Op.not]: null },
      },
      raw: true,
    });
  };

}
module.exports = bspcFourReportHelper
