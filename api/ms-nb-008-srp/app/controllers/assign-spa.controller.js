const { Op, col,where ,literal, Sequelize, NUMBER } = require("sequelize");
const db = require("../models");
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const userModel = db.userModel;
const srpCropWise = db.seedRollingPlanCropWisesModel;
const cropModel = db.cropModel
const agencyDetail = db.agencyDetailModel
const srpAssignCropsModel=db.srpAssignCropsModel;
const srpAssignCropBspcMappingsModel=db.srpAssignCropBspcMappingsModel;

class SrpWillingnessController {

  // static getSrpVarietyAssignBySpa = async (req, res) => {
  //   try {
  //     // 1️⃣ Get final submitted replanning data
  //     const { year, season, crop_code } = req.query;
  //     console.log(year, season, crop_code, "wwwwwwwwwwwwwwwwwwwwwwwwwwwwwww")
  //     const crop_wise = await db.srpCropModel.findOne({
  //       where: { year: year, season: season, crop_code: crop_code }
  //     });
  //     if (!crop_wise) {
  //       return response(
  //         res,
  //         status.DATA_NOT_FOUND,
  //         400,
  //         []
  //       );
  //     }
  //     const replanningData = await db.srpStateReplanningModel.findAll({
  //       where: { is_final_submit: true, is_available: true, srp_crop_wise_id: crop_wise.id },
  //       include: [{
  //         model: db.srpVarietyModel,
  //         required: true,
  //         include: [{
  //           model: db.varietyModel,
  //           required: true,
  //           attributes: ["variety_name"]

  //         }],
  //         attributes: ["variety_code",]
  //       }],
  //       attributes: ["quantity"],
  //       raw: true
  //     });
  //     const newVarieties = await db.srpStateReplanningNewVarietiesModel.findAll({
  //       where: { is_final_submit: true, is_accept: true, srp_crop_wise_id: crop_wise.id },

  //       include: [{
  //         model: db.varietyModel,
  //         required: true,
  //         attributes: ["variety_name", "variety_code"]
  //       }],
  //       attributes: ["quantity_required", "quantity_available"],
  //       raw: true
  //     });

  //     const replaceVarieties =
  //       await db.srpStateReplanningReplaceVaritiesModel.findAll({
  //         where: {
  //           is_final_submit: true,
  //           is_accept: true
  //         },
  //         include: [
  //           {
  //             model: db.srpStateReplanningModel,
  //             required: true,
  //             where: {
  //               srp_crop_wise_id: crop_wise.id
  //             },
  //             attributes: ["srp_crop_wise_id"],
  //           },

  //           {
  //             model: db.varietyModel,
  //             required: true,
  //             attributes: ["variety_name"]
  //           }


  //         ],
  //         attributes: ["replace_quantity", "replace_variety_code"]
  //       });

  //     const baseData = replanningData.map(item => {


  //       return {
  //         variety_code: item['seed_rolling_plan_variety_wise.variety_code'],
  //         variety_name: item['seed_rolling_plan_variety_wise.m_crop_variety.variety_name'],
  //         quantity: item.quantity,
  //         foundation_seed: item['seed_rolling_plan_variety_wise.foundation_seed'],
  //         required_qty_of_certified_seeds:
  //           item['seed_rolling_plan_variety_wise.foundation_seed']
  //       };
  //     });

  //     const newData = newVarieties.map(item => {

  //       return {
  //         variety_code: item['m_crop_variety.variety_code'],
  //         variety_name: item['m_crop_variety.variety_name'],
  //         quantity: item.quantity_required,
  //         quantity_available: item.quantity_available
  //       }
  //     });

  //     const replaceData = replaceVarieties.map(item => {
  //       console.log(item, "item");

  //       return {
  //         variety_code: item.replace_variety_code, // agar available ho
  //         variety_name: item.m_crop_variety?.variety_name,
  //         quantity: item.replace_quantity
  //       };
  //     });

  //     const finalData = [
  //       ...baseData,
  //       ...newData,
  //       ...replaceData
  //     ];

  //     return response(
  //       res,
  //       status.DATA_AVAILABLE,
  //       200,
  //       finalData
  //     );

  //   } catch (error) {
  //     console.error(error);
  //     return response(
  //       res,
  //       status.ERROR,
  //       500,

  //     );
  //   }
  // };
  static getSrpSpaStateId = async (req, res) => {
    try {
      const userId = req.body?.loginedUserid?.id;
      const userData = await userModel.findOne({
        where: { id: userId, user_type: "IN" },
        include: [
          {
            model: db.agencyDetailModel,
            required: true,
            attributes: ["state_id", "user_id"]
          }
        ],

      });
      const formattedData = userData
        ? {
          user_id: userData.agency_detail.user_id,
          state_code: userData.agency_detail.state_id
        }
        : null;
      return response(
        res,
        status.DATA_AVAILABLE,
        200,
        formattedData
      );
    }

    catch (error) {
      console.error("Error in postSrpCropWiseData:", error);
      return response(res, status.DATA_NOT_AVAILABLE, 500);

    }
  }
  static postSrpSpaData = async (req, res) => {
    try {
      const { spaDetails, year, season, crop_code, action } = req.body;

      const isDraft = action === "draft" ? 1 : 0;
      const isFinalSubmit = action === "final" ? 1 : 0;

      const savedRecords = [];

      for (const crop of spaDetails) {
        const {
          variety_code,
          breeder_seed,
          foundation_seed,
          certified_seed,
          assign_spa = []
        } = crop;

        // 1️⃣ Find or Create SRP Willingness
        let srpRecord = await db.srpCropVarietyFinalModel.findOne({
          where: { year, season, crop_code, variety_code }
        });

        if (!srpRecord) {
          srpRecord = await db.srpCropVarietyFinalModel.create({
            crop_code,
            variety_code,
            year,
            season,
            foundation_seed,
            certified_seed,
            breeder_seed,
            is_draft: isDraft,
            is_final_submit: isFinalSubmit
          });
        } else {
          await srpRecord.update({
            foundation_seed,
            certified_seed,
            breeder_seed,
            is_draft: isDraft,
            is_final_submit: isFinalSubmit
          });
        }

        savedRecords.push(srpRecord);
        const assignSpaArray = Array.isArray(assign_spa)
          ? assign_spa
          : [];

        for (const spa of assignSpaArray) {
          const {
            spa_user_id,
            certified_seed_quantity,

          } = spa;
          const assignSpa = await db.srpAssignSpaModel.findOne({
            where: { srp_final_id: srpRecord.id, spa_user_id, is_active: true }
          })
          if (!assignSpa) {
            await db.srpAssignSpaModel.create({
              srp_final_id: srpRecord.id,
              spa_user_id,
              certified_seed_quantity,
              is_active: true,
              is_draft: isDraft,
              is_final_submit: isFinalSubmit
            });
          }
          else {
            await assignSpa.update(
              {
                certified_seed_quantity, spa_user_id, is_draft: isDraft,
                is_final_submit: isFinalSubmit
              },
              { where: { srp_final_id: srpRecord.id } }
            );
          }
        }
      }

      const message =
        action === "final"
          ? "Crop data finalized successfully"
          : "Crop data saved as draft successfully";

      return response(res, message, 200, savedRecords);

    } catch (error) {
      console.error("Error in postSrpWillingnessData:", error);
      return response(res, status.DATA_NOT_AVAILABLE, 500);
    }
  };
  static getCropName = async (req, res) => {
    try {
      const { crop_code } = req.query;
      const data = await db.cropModel.findOne({
        where: { crop_code: crop_code },
        attributes: ["crop_name"]
      })

      return response(res, status.DATA_AVAILABLE, 200, data);
    } catch (error) {

    }
  }
  static deleteSrpSpa = async (req, res) => {
    try {
      const { id } = req.query;

      // Check if exists
      const data = await db.srpAssignSpaModel.findOne({
        where: { id }
      });


      if (!data) {
        return response(res, "Not Found", 404, []);
      }

      // Update is_active
      const updateData = await db.srpAssignSpaModel.update(
        { is_active: false },     // values to update
        { where: { id } }         // condition
      );
      if (updateData[0] === 0) {
        return response(res, "Already Inactive or is_additional = false", 400, []);
      }

      return response(res, "Data Deleted Successfully!", 200, updateData);

    } catch (error) {
      console.log(error);
      return response(res, "Something went wrong", 500, []);
    }
  }

  static getSrpVarietyAssignBySpa = async (req, res) => {
    const { year, season, crop_code } = req.query;
    const userId = req.body?.loginedUserid?.id;

    const user = await userModel.findOne({
      where: { id: userId, user_type: "IN" },
    });

    if (!user) {
      return response(res, status.DATA_NOT_AVAILABLE, 404, []);
    }


    const replanningExists = await db.srpCropVarietyFinalModel.findOne({
      where: { year: year, season: season, crop_code: crop_code }
    })

    if (replanningExists) {
      // 🔵 CASE 2: Replanning Already Saved
      const result = await getSrpSpaData(year, season, crop_code);
      return response(res, "Replanning Data Available", 200, result);
    } else {
      // 🟢 CASE 1: Fresh Load (No replanning yet)
      const result = await getSrpFreshData(year, season, crop_code);
      return response(res, "Fresh Data Available", 200, result);
    }
  }



  static getAllYear = async (req, res) => {
    try {
      const userid = req.body?.loginedUserid?.id;
  
      const data = await db.srpAssignCropsModel.findAll({
        include: [
          {
            model: db.srpAssignCropBspcMappingsModel,
            required: true,
            attributes: [],
            where: {
              bspc_id: userid,
              is_active: true
            }
          },
          {
            model: db.mFinYearModel,
            as: "financial_year",
            attributes: []
          }
        ],
        attributes: [
          [db.Sequelize.col('financial_year.fin_year'), 'year_name'],
          [db.Sequelize.col('financial_year.year'), 'id']
        ],
        group: [
          'financial_year.fin_year',
          'financial_year.year'
        ],
        order: [
          [db.Sequelize.col('financial_year.fin_year'), 'DESC']
        ],
        raw: true
      });
  
      return res.send({
        status: true,
        data: data
      });
  
    } catch (error) {
      console.log(error);
    }
  };
  
  
  
  
  static getSeasonByYear = async (req, res) => {
    try {
      const { year } = req.body;
      const userid = req.body?.loginedUserid?.id;
  
      const data = await db.srpAssignCropsModel.findAll({
        where:{
          year:String(year)
        },
        include: [
          {
            model: db.srpAssignCropBspcMappingsModel,
            required: true,
            attributes: [],
            where: {
              bspc_id: userid,
              is_active: true
            }
          }
        ],
        attributes: ['season'],
        group: ['season'],
        order: [['season', 'DESC']],
        raw: true
      });
  
      const formattedData = data.map(item => ({
        season_name: item.season,
        id: item.season
      }));
  
      return res.send({
        status: true,
        data: formattedData
      });
  
    } catch (err) {
      console.log(err);
      return res.send({
        message: "Something went wrong"
      });
    }
  };
  

  static getCropBySeasonYear = async (req, res) => {
    try {
      const { season, year } = req.body;
      const userid = req.body?.loginedUserid?.id;
  
      const data = await db.srpAssignCropsModel.findAll({
        where: {
          season: season,
          year: String(year)  
        },
        attributes: [
          [db.Sequelize.fn('DISTINCT', db.Sequelize.col('m_crop.crop_name')), 'crop_name'],
          ['crop_code', 'id']
        ],
        include: [
          {
            model: db.srpAssignCropBspcMappingsModel,
            required: true,
            attributes: [],
            where: {
              bspc_id: userid,
              is_active: true
            }
          },
          {
            model: db.cropModel,
            as: 'm_crop',   
            attributes: []
          }
        ],
        order: [[db.Sequelize.col('crop_name'), 'ASC']],
        raw: true
      });
  
      return res.send({
        status: true,
        data: data
      });
  
    } catch (err) {
      console.log(err);
    }
  };

static getVaritesDetails = async (req, res) => {
  try {
    const userid = req.body?.loginedUserid?.id;
    const { crop_code, season, year } = req.body;


    const dataWillingness = await db.srpWillingnessModel.findAll({
      where: {
        season,
        year: String(year),
        crop_code,
        user_id: userid,
        is_active: true,
      },
      include: [
       
        { 
          model: db.varietyModel,
           required:false,
          attributes: ['variety_name', 'variety_code']
        },
        { 
          model: db.srpVarietyModel, 
            required:false,
          as: 'vw' 
        },
         {
          model: db.srpWillingnessReplaceModel,
          as: "seed_rolling_plan_willingness_replaces",
           required:false,
          where: {is_active: true },
          include: [
            {
              model: db.varietyModel,
              // attributes: ['variety_n', 'variety_c'],
              as: "m_crop_variety"  
            }
          ]
        }
      ],
      distinct: true
    });


    const data = await db.srpAssignCropsModel.findAll({
      where: { season, year: String(year), crop_code,is_final_submit:true,is_draft:true },
      include: [
        { model: db.srpVarietyModel, as: 'variety_details' },
        {
          model: db.srpAssignCropBspcMappingsModel,
          required: true,
          where: { bspc_id: userid, is_active: true }
        },
        { model: db.varietyModel, as: "m_variety", attributes: ['variety_name', 'variety_code'] }
      ],
      distinct: true
    });

    const willingnessPlain = dataWillingness.map(i => i.get({ plain: true }));
    const assignPlain = data.map(i => i.get({ plain: true }));
    const normalizeResponse = (rows, type) => {
      return rows.map(item => ({
        id: item.id,
        season: item.season,
        is_final_submit:(type)?false:item.is_final_submit,
        is_draft:(type)?false:item.is_draft,
        year: item.year,
        crop_code: item.crop_code,
        willingness:(type)?true: item.willingness,
        breeder_quantity: type ? '' : item.quantity,
        remarks:item?.remarks?item.remarks:'',
        is_additional: item.is_additional || false,
        variety_name: type
          ? item.m_variety?.variety_name || ''
          : item.m_crop_variety?.variety_name || '',
        variety_code: type
          ? item.m_variety?.variety_code || ''
          : item.m_crop_variety?.variety_code || '',
        breeder_seed: type
          ? item.variety_details?.breeder_seed || 0
          : item.vw?.breeder_seed || 0,
        replace_data: item.seed_rolling_plan_willingness_replaces || []
      }));
    };

    const finalData = willingnessPlain.length
      ? normalizeResponse(willingnessPlain, 0)
      : normalizeResponse(assignPlain, 1);

    return res.send({
      status: true,
      data: finalData
    });

  } catch (error) {
    console.log(error);
    return res.send({
      status: false,
      message: "Something went wrong"
    });
  }
};
  static getVarietyDetailsByCropCode=async (req,res)=>{
    try{
      const {year,season, crop_code } = req.body;
      const userid = req.body?.loginedUserid?.id;

      const usedVarieties = await db.srpAssignCropsModel.findAll({
        where:{
          year:String(year),
          season:season,
          crop_code:crop_code
        },
          include: [
            {
              model: db.srpAssignCropBspcMappingsModel,
              // required: false,
              attributes: [],
              where: {
                bspc_id: userid,
                is_active: true
              }
            },
          ],
          attributes: ["variety_code"],
          raw: true
      });

      const usedCodes = usedVarieties.map(v => v.variety_code);
      const varieties = await db.varietyModel.findAll({
        where: {
            crop_code: crop_code,
            variety_code: {
                [db.Sequelize.Op.notIn]: usedCodes
            }
        },
        order: [["variety_name", "ASC"]],
        raw: true
    });


    return response(res, status.DATA_AVAILABLE, 200, varieties);
    }catch(err){
      console.log(err);
      res.send({
        status:false,
        message:"Something went's wrong"
      })
    }
  }

  static postAddSrpWillingnessData = async (req, res) => {
    try {
        const { willingnessData, year, season, crop_code, action } = req.body;

        const user_id = req.body?.loginedUserid?.id;
        const userData = await db.userModel.findOne({ where: { id: user_id } });
        
        if (userData.user_type !== "BPC") {
            return response(res, 'Not Access Other User', 403);
        }

        const isDraft = action === "draft" ? 1 : 1;
        const isFinalSubmit = action === "final" ? 1 : 0;
        const savedRecords = [];

        for (const crop of willingnessData) {

            const {
                variety_code,
                quantity,
                is_additional,
                willingness,
                replace_varieties
            } = crop;

            const remarks =
                is_additional ? (crop.remarks ?? null) : null;

            const existing = await db.srpWillingnessModel.findOne({
                where: { year, season, crop_code, variety_code,user_id:user_id }
            });
            console.log('existing======',existing);
            if (!existing) {
                if (willingness === true) {
                    console.log( "step:2")
                    const newCrop = await db.srpWillingnessModel.create({
                        crop_code,
                        variety_code,
                        year,
                        season,
                        is_active: true,
                        quantity,
                        is_additional,
                        remarks,
                        user_id,
                        willingness,
                        is_draft: isDraft,
                        is_final_submit: isFinalSubmit
                    });

                    savedRecords.push(newCrop);
                }

                // CASE NEW NO
                else {
                    console.log("step:3......................existing")
                    const baseEntry = await db.srpWillingnessModel.create({
                        crop_code,
                        variety_code,
                        year,
                        season,
                        is_active:true,
                        quantity,                // ✔ NO always 0
                        is_additional,
                        remarks,
                        user_id,
                        willingness,
                        is_draft: isDraft,
                        is_final_submit: isFinalSubmit
                    });

                    savedRecords.push(baseEntry);
                    // CREATE MULTIPLE REPLACEMENTS
                    if (Array.isArray(replace_varieties)) {
                        // for (const item of replace_varieties) {
                        //     console.log("step:5......................existing")
                        //     const rep = await db.srpWillingnessReplaceModel.create({
                        //         srp_willingness_id: baseEntry.id,
                        //         replace_variety_code: item.replace_variety_code,
                        //         quantity: item.quantity,
                        //         is_active: true
                        //     });
                        //     savedRecords.push(rep);
                        // }



                        if (replace_varieties?.length) {
                          const payload = replace_varieties.map(item => ({
                            srp_willingness_id: baseEntry.id,
                            replace_variety_code: item.replace_variety_code,
                            quantity: item.quantity,
                            is_active: true, 
                            // user_id:user_id
                          }));
                          const savedRecords = await db.srpWillingnessReplaceModel.bulkCreate(payload);
                        }
                        console.log("step:......................existing")
                    }
                }

                continue;
            }

            // -------------------------------------------------------
            // 2️⃣ EXISTING RECORD CASES
            // -------------------------------------------------------
            else {

                if (willingness === true) {

                    await existing.update({
                        is_active: true,
                        quantity,
                        is_additional: existing.remarks ? true : false, 
                        remarks: existing.remarks ?? null,       
                        willingness: true,
                        is_draft: isDraft,
                        is_final_submit: isFinalSubmit,
                        user_id:user_id
                    });
                    savedRecords.push(existing);
                    await db.srpWillingnessReplaceModel.update(
                        { is_active: false },
                        { where: { srp_willingness_id: existing.id, is_active: true } }
                    );
                }
                // -----------------------------
                // CASE: YES → NO
                // -----------------------------
                else {

                    await existing.update({
                        is_active: true,
                        quantity: 0,           
                        is_additional,
                        remarks,
                        willingness: false,
                        user_id:user_id,
                        is_draft: isDraft,
                        user_id:user_id,
                        is_final_submit: isFinalSubmit
                    });
                    savedRecords.push(existing);
                    await db.srpWillingnessReplaceModel.update(
                        { is_active: true },
                        { where: { srp_willingness_id: existing.id, is_active: true } }
                    );
                    if (Array.isArray(replace_varieties) && replace_varieties.length > 0) {
                        for (const item of replace_varieties) {
                            const existingReplace = await db.srpWillingnessReplaceModel.findOne({
                                where: {
                                    srp_willingness_id: existing.id,
                                    replace_variety_code: item.replace_variety_code,
                                    // user_id:user_id
                                }
                            });
                            // Update existing replace row
                            if (existingReplace) {
                                await existingReplace.update({
                                    quantity: item.quantity ?? 0,
                                    is_active: true,
                                    // user_id:user_id
                                });

                                savedRecords.push(existingReplace);
                            }
                            // Create new replace row
                            else {
                                const newReplace = await db.srpWillingnessReplaceModel.create({
                                    srp_willingness_id: existing.id,
                                    replace_variety_code: item.replace_variety_code,
                                    quantity: item.quantity ?? 0,
                                    is_active: true,
                                    user_id:user_id
                                });

                                savedRecords.push(newReplace);
                            }
                        }
                    }
                } 

                savedRecords.push(existing);
            }

        }

        const message =
            action === "final"
                ? "Crop data finalized successfully"
                : "Crop data saved as draft successfully";

        return response(res, message, 200, savedRecords);

    } catch (error) {
        console.error("Error in postSrpCropWiseData:", error);
        return response(res, status.DATA_NOT_AVAILABLE, 500);
    }
  };


  static getSrpWillingnessReplaceVariety=async (req,res)=>{
    try{

      const { id } = req.query;

        const data = await db.srpWillingnessReplaceModel.findOne({
            where: { id }
        });

        if (!data) {
            return response(res, "Not Found", 404, []);
        }

        const updateData = await db.srpWillingnessReplaceModel.update(
            { is_active: false },    
            { where: { id } }      
        );

        return response(res, "Data Deleted Successfully!", 200, updateData);

    }catch(err){
      console.log(err);
      return res.send({
        status:false,
        message:"Something went's wrong"
      })
    }
  };

  static deleteSrpWillingness=async (req,res)=>{
    try{
          const { id } = req.query;
          const data = await db.srpWillingnessModel.findOne({
              where: { id }
          });

          if (!data) {
              return response(res, "Not Found", 404, []);
          }
          const updateData = await db.srpWillingnessModel.update(
              { is_active: false },     
              { where: { id, is_additional: true } }        
          );
          if (updateData[0] === 0) {
              return response(res, "Already Inactive or is_additional = false", 400, []);
          }

          return response(res, "Data Deleted Successfully!", 200, updateData);

    }catch(err){
      console.log(err);
      return res.send({
        status:false,
        message:"Something went's wrong"
      })
    }
  }

  static getSrpWillingnessIndentorName = async (req, res) => {
        try {
            const { year, season, crop_code, variety_code } = req.query;

            const varieties = await db.srpVarietyModel.findAll({
                where: {
                    ...(variety_code && { variety_code }),
                    is_active: true,
                    is_final_submit: true
                },

                include: [
                    {
                        model: db.srpCropModel,
                        as: "seed_rolling_plan_crop_wises",
                        required: true,
                        where: {
                            year, season, crop_code,
                            is_active: true,
                            is_final_submit: true
                        },
                        attributes: [],

                        include: {
                            model: db.userModel,
                            required: true,
                            attributes: ["name", "user_type",]
                        }
                    },
                ],
                attributes: ["breeder_seed"],
                raw: true
            });


            const formattedData = varieties.map(item => ({
                breeder_seed: item.breeder_seed,
                user_name: item["seed_rolling_plan_crop_wises.user.name"]
            }));
            return response(res, status.DATA_AVAILABLE, 200, formattedData);

        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error)
        }
  };



  static getWillingnessStatusYear=async (req,res)=>{
    try{
      const data=await db.srpAssignCropsModel.findAll({
        where:{
          is_final_submit:true,
          willing_to_produced:1
        },
        include:[
          {
            model: db.mFinYearModel,
            as: "financial_year",
            attributes: []
          }
        ],
           attributes: [
          [db.Sequelize.col('financial_year.fin_year'), 'year_name'],
          [db.Sequelize.col('financial_year.year'), 'id']
        ],
        group: [
          'financial_year.fin_year',
          'financial_year.year'
        ],
        order: [
          [db.Sequelize.col('financial_year.fin_year'), 'DESC']
        ],
        raw: true
      });

      return res.send({
        status:true,
        data:data
      })


    }catch(err){
      console.log(err);
      return res.send({
        status:false,
        message:"Something went's wrong"
      })
    }
  }

  static getWillingnessStatusSeason=async (req,res)=>{
    try{
       const { year } = req.body;
      const userid = req.body?.loginedUserid?.id;
  
      const data = await db.srpAssignCropsModel.findAll({
        where:{
          year:String(year),
          is_final_submit:true,
          willing_to_produced:1

        },
        attributes: ['season'],
        group: ['season'],
        order: [['season', 'ASC']],
        raw: true
      });
  
      const formattedData = data.map(item => ({
        season_name: item.season,
        id: item.season
      }));
      formattedData.sort((a,b)=>b.id>a.id?1:-1)
  
      return res.send({
        status: true,
        data: formattedData
      });

    }catch(err){
      console.log(err);
    }

  }

  static getWillingnessStatusCropBySeasonYear=async(req,res)=>{
    try{
        const { season, year } = req.body;  
      const data = await db.srpAssignCropsModel.findAll({
        where: {
          season: season,
          year: String(year),
          is_final_submit:true,
          willing_to_produced:1

        },
        attributes: [
          [db.Sequelize.fn('DISTINCT', db.Sequelize.col('m_crop.crop_name')), 'crop_name'],
          ['crop_code', 'id']
        ],
        include: [
          {
            model: db.cropModel,
            as: 'm_crop',   
            attributes: []
          }
        ],
        order: [[db.Sequelize.col('m_crop.crop_name'), 'ASC']],
        raw: true
      });
  
      return res.send({
        status: true,
        data: data
      });

    }catch(err){
      console.log(err);
    }
  }


  static WillingnessStatusDataByYearSeasonCrop=async (req,res)=>{
    try{
      const {year,season,crop}=req.body;
      if(year=='' ||  season=='' || crop==''){
        return res.send({
          status:false,
          data:[]
        })
      }


        const data = await db.srpAssignCropsModel.findAll({
        where: {
          year: String(year),
          season: season,
          crop_code: crop,
          is_final_submit: true,
          willing_to_produced: 1
        },
        attributes: [
          'id',
          'crop_code',
          'variety_code',
          'year',
          'season',
          'is_final_submit',
          'is_draft'
        ],
        include: [

          {
            model: db.varietyModel,
            as: "m_variety",
            attributes: ['variety_name', 'variety_code']
          },

          {
            model: db.srpVarietyModel,
            as: 'variety_details',
            required: false,
            attributes: ['breeder_seed'],
            where: { is_active: true }
          },
          {
            model: db.srpAssignCropBspcMappingsModel,
            required: true,
            where: { is_active: true },
            attributes: ['bspc_id'],

            include: [

              {
                model: db.agencyDetailModel,
                as: "agency_details",   
                attributes: ['agency_name']
              },
              {
                model: db.srpWillingnessModel,
                as: "willingness",
                required: false,
                where: {
                  year: String(year),
                  season: season,
                  crop_code: crop,
                  is_active: true,
                  is_additional:false,
                  variety_code: {
                      [Op.eq]: col('srp_assign_crops.variety_code')
                  }
                },
                include: [
                  {
                    model: db.srpWillingnessReplaceModel,
                    as: "seed_rolling_plan_willingness_replaces",
                    required: false,
                    separate: true,
                    where: { is_active: true },
                    attributes: ['quantity','replace_variety_code'],
                    include: [
                      {
                        model: db.varietyModel,
                        as: "m_crop_variety",
                        attributes: ['variety_name', 'variety_code']
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      });

      return res.send({
        status:true,
        data:data
      })
    }catch(err){
      console.log(err);
    }
  }
  static getAddditionalWillingnesByYearSeasonCrop=async (req,res)=>{
    try{
       const {year,season,crop}=req.body;
        if(year=='' ||  season=='' || crop==''){
        return res.send({
          status:false,
          data:[]
        })
      }
       const data= await db.srpWillingnessModel.findAll({
          where: {
            year: String(year),
            season: season,
            crop_code: crop,
            is_active: true,
            is_additional:true
          },
          include:[
            { 
              model: db.varietyModel,
              required:false,
              attributes: ['variety_name', 'variety_code']
            },
            {
              model: db.agencyDetailModel,
              as: "agency_details",   
              attributes: ['agency_name','user_id']
            }

          ],
          attributes:['quantity','remarks']
       })

       const groupedData = Object.values(
          data.reduce((acc, item) => {

            const agencyName = item.agency_details?.agency_name;
            const userId = item.agency_details.user_id;

            const key = `${agencyName}_${userId}`;

            if (!acc[key]) {
              acc[key] = {
                agency_name: agencyName,
                user_id: userId,
                records: []
              };
            }

            acc[key].records.push({
              variety_name:item.m_crop_variety.variety_name,
              variety_code:item.m_crop_variety.variety_code,
              remarks:item.remarks,
              quantity:item.quantity
            });

            return acc;
          }, {})
        );

        return res.send({
          status:true,
          data:groupedData
        })

    }catch(err){
      console.log(err);
      return res.send({
        status:false,
        messages:"Something went's wrong"
      })
    }
  } 
}








async function getSrpFreshData(year, season, crop_code) {

  const crop_wise = await db.srpCropModel.findOne({
    where: { year: year, season: season, crop_code: crop_code }
  });
  if (!crop_wise) {
    return response(
      res,
      status.DATA_NOT_FOUND,
      400,
      []
    );
  }
  const replanningData = await db.srpStateReplanningModel.findAll({
    where: { is_final_submit: true, is_available: true, srp_crop_wise_id: crop_wise.id },
    include: [{
      model: db.srpVarietyModel,
      required: true,
      include: [{
        model: db.varietyModel,
        required: true,
        attributes: ["variety_name"]

      }],
      attributes: ["variety_code",]
    }],
    attributes: ["quantity"],
    raw: true
  });
  const newVarieties = await db.srpStateReplanningNewVarietiesModel.findAll({
    where: { is_final_submit: true, is_accept: true, srp_crop_wise_id: crop_wise.id },

    include: [{
      model: db.varietyModel,
      required: true,
      attributes: ["variety_name", "variety_code"]
    }],
    attributes: ["quantity_required", "quantity_available"],
    raw: true
  });

  const replaceVarieties =
    await db.srpStateReplanningReplaceVaritiesModel.findAll({
      where: {
        is_final_submit: true,
        is_accept: true
      },
      include: [
        {
          model: db.srpStateReplanningModel,
          required: true,
          where: {
            srp_crop_wise_id: crop_wise.id
          },
          attributes: ["srp_crop_wise_id"],
        },

        {
          model: db.varietyModel,
          required: true,
          attributes: ["variety_name"]
        }


      ],
      attributes: ["replace_quantity", "replace_variety_code"]
    });

  const baseData = replanningData.map(item => {


    return {
      variety_code: item['seed_rolling_plan_variety_wise.variety_code'],
      variety_name: item['seed_rolling_plan_variety_wise.m_crop_variety.variety_name'],
      breeder_seed: item.quantity,

    };
  });

  const newData = newVarieties.map(item => {

    return {
      variety_code: item['m_crop_variety.variety_code'],
      variety_name: item['m_crop_variety.variety_name'],
      breeder_seed: item.quantity_required,
      quantity_available: item.quantity_available
    }
  });

  const replaceData = replaceVarieties.map(item => {
    console.log(item, "item");

    return {
      variety_code: item.replace_variety_code, // agar available ho
      variety_name: item.m_crop_variety?.variety_name,
      breeder_seed: item.replace_quantity
    };
  });

  const finalData = [
    ...baseData,
    ...newData,
    ...replaceData
  ];

  return finalData;
}

async function getSrpSpaData(year, season, crop_code) {

  const srpFinalData = await db.srpCropVarietyFinalModel.findAll({
    where: { year, season, crop_code },
    include: [{
      model: db.varietyModel,
      attributes: ["id", "variety_code", "variety_name"]
    }],
    attributes: ["id", "crop_code", "variety_code", "breeder_seed", "foundation_seed", "certified_seed", "is_draft", "is_final_submit"],
    raw: true
  });

  const srpFinalIds = srpFinalData.map(d => d.id);
  const spaAssignData = await db.srpAssignSpaModel.findAll({
    where: {
      srp_final_id: srpFinalIds,
      is_active: true
    },
    include: [{
      model: db.agencyDetailModel,
      attributes: ["user_id", "agency_name"],
      required: true
    }],


    raw: true
  });

  const result = srpFinalData.map(final => {
    console.log(final, "result")
    return {

      id: final.id,
      crop_code: final.crop_code,
      variety_code: final.variety_code,
      variety_name: final['m_crop_variety.variety_name'] || null,
      breeder_seed: final.breeder_seed,
      foundation_seed: final.foundation_seed,
      certified_seed: final.certified_seed,
      is_draft: final.is_draft,
      is_final_submit: final.is_final_submit,
      assign_spa: spaAssignData
        .filter(spa => spa.srp_final_id === final.id)
        .map(spa => ({
          id: spa.id,
          spa_user_id: spa.spa_user_id,
          spa_name: spa['agency_detail.agency_name'],
          certified_seed_quantity: spa.certified_seed_quantity
        }))
    };
  });
  return result;



}


module.exports = SrpWillingnessController
