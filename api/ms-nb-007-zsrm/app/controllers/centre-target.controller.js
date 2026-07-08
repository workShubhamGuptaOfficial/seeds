require('dotenv').config()
const response = require('../_helpers/response')
const sequelize = require('sequelize');
const { Op } = require('sequelize');
const db = require("../models");
const status = require('../_helpers/status.conf');




class centreTargetController{
   async getCentreTargetYear(req,res){
      try{
        const data=await db.zsrmMfinYearModel.findAll({
          where:{
            year:{[Op.gt]:2007}
          },
            attributes:['year','fin_year'],
            order: [['year', 'DESC']]
        });
        return response(res, status.DATA_AVAILABLE, 200,data);
      }catch(err){
        console.log(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }

    async getCentralTargetImplementingAgency(req,res){
      try{
          const nsrIndenterUser=[
          'ind-wb',
          'ind-tn',
          'ind-hp',
          'ind-jk',
          'ind-nsc'
        ];
        const indentarData=await db.userModel.findAll({
          where:{
            is_active:1,
            unm:{ [Op.in]: nsrIndenterUser }
          },
          attributes:['id','name'],
           order: [['name', 'ASC']]
        })

        const data=await db.userModel.findAll({
          where:{
              is_active:1,
            user_type:'SCA'
          },
           attributes:['id','name'],
           order: [['name', 'ASC']]
        });

        const finalArray=[...indentarData,...data];
      finalArray?.sort((a, b) => a.name.localeCompare(b.name));
        return response(res, status.DATA_AVAILABLE, 200, finalArray);
  
      }catch(err){
         return response(res, status.DATA_AVAILABLE, 500,err.message);
      }
    }

    async getCentreTargetSeason(req,res){
        try{
          const data=await db.seasonModel.findAll({
            attributes:['season','season_code'],
            order: [['season_code', 'ASC']]
          });
        return response(res, status.DATA_AVAILABLE, 200,data);
    
      }catch(err){
        console.log(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }

    async getCentreTargetCropGroup(req,res){
        try{
          const data=await db.cropGroupModel.findAll({
            attributes:['group_name','group_code'],
             order: [['group_name', 'ASC']]
          });

          
        return response(res, status.DATA_AVAILABLE, 200,data);

        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
        }

    }

    async getCentreTargetCropName(req,res){
        try{
            const {crop_group,season_code} =req.query;
          const data=await db.cropModel.findAll({
            where:{
                group_code:crop_group,
                // season:season_code
            },
            attributes:['crop_name','crop_code'],
            order: [['crop_name', 'ASC']]
          });
           return response(res, status.DATA_AVAILABLE, 200,data);


        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
        }
    }

    async getCentreTargetVarietyName(req,res){
         try{
            const {crop_code}=req.query;
          const data=await db.varietyModel.findAll({
            where:{
                crop_code:crop_code
            },
            attributes:['variety_name','variety_code'],
             order: [['variety_name', 'ASC']]
          });
          return response(res, status.DATA_AVAILABLE, 200,data);
        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
        }
    }

    async addCentreTargetData(req, res) {
      try {
           const user_id = req.body.loginedUserid.id;
        const {year,implementing_agency,seed_class,season,crop_group,crop_code,variety_code,qty_target} = req.body;
        const obj = {year,implementing_agency,seed_class,season,crop_group,crop_code,variety_code};
        const exists = await db.nsrCentralTargetModel.findOne({
          where: obj
        });
        if (exists) {
           return response(res, status.DATA_NOT_AVAILABLE, 203,{
            status: false,
            message: "Record already exists with same combination"
          });
        }
        const data = await db.nsrCentralTargetModel.create({
          ...obj,
          user_id,
          qty_target
        });
        return response(res, status.DATA_AVAILABLE, 201,data);
      } catch (err) {
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }

    
   async editCentreTargetData(req, res) {
      try {
        const {
          id,year,implementing_agency,seed_class,season,crop_group,crop_code,variety_code,qty_target} = req.body;
        if (!id) {
          return response(res, status.DATA_NOT_AVAILABLE, 409,{
            status: false,
            message:"ID is required"
          });
        }
        const exists = await db.nsrCentralTargetModel.findOne({
          where: {
            year,
            implementing_agency,
            seed_class,
            season,
            crop_group,
            crop_code,
            variety_code,
            id: { [Op.ne]: id }  
          }
        });

        if (exists) {
           return response(res, status.DATA_NOT_AVAILABLE,203,{
            status: false,
            message: "Record already exists with same combination"
          });
        }

        const result = await db.nsrCentralTargetModel.update(
          {
            year,
            implementing_agency,
            seed_class,
            season,
            crop_group,
            crop_code,
            variety_code,
            qty_target
          },
          {
            where: { id }
          }
        );

        if (result[0] === 0) {
         return response(res, status.DATA_NOT_AVAILABLE, 404,{
          status: false,
          message: "Record not found"
        });
        }

         return response(res, status.DATA_AVAILABLE, 201,{
          status: true,
          message:"Data updated successfully"
        });

    
      } catch (err) {
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }
    async deleteCentreTargetData(req, res) {
      try {
        const { id } = req.query;

        if (!id) {
           return response(res, status.DATA_NOT_AVAILABLE, 400,
            {
               status: false,
              message:"ID not found"
            }
           );
        }

        const result = await db.nsrCentralTargetModel.update(
          { is_active: 0 },
          {
            where: { id }
          }
        );

        if (result[0] === 0) {
           return response(res, status.DATA_NOT_AVAILABLE, 400,
            {
              status: false,
              message: "Record not found"
            }
           );
        }
         return response(res, status.DATA_AVAILABLE, 200,
            {
              status: true,
              message:"Record deleted successfully"
            }
           );

      } catch (err) {
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
          {
            status: false,
            message:err.message
          }
          );
      }
    }

    async getCentreTargetData(req,res){
      try{
        const {year,implementing_agency,seed_class,season,crop_group,crop_code}=req.body;
        const whereCondition={
          is_active:1
        };
        if(year){
          whereCondition['year']=year;
        }
        if(implementing_agency){
          whereCondition['implementing_agency']=implementing_agency;
        }
        if(seed_class){
          whereCondition['seed_class']=seed_class;
        }
        if(season){
          whereCondition['season']=season;
        }
        if(crop_group){
          whereCondition['crop_group']=crop_group;
        }
        if(crop_code){
          whereCondition['crop_code']=crop_code;
        }
        const data = await db.nsrCentralTargetModel.findAll({
          where: whereCondition,
          include: [
            {
              model:db.seasonModel,
              attributes:['season']
            },
            {
              model:db.userModel,
              attributes:['name']
            },
            {
              model:db.zsrmMfinYearModel,
              attributes:['fin_year']
            },
            {
              model: db.cropGroupModel,
              attributes:['group_code','group_name']
            },
            {
              model: db.cropModel,
              attributes:['crop_code','crop_name']
            },
            {
              model: db.varietyModel,
              attributes:['variety_name','variety_code']
            }
          ],
          order: [
            ['updated_at', 'DESC']  
          ],
          raw:true
        });
        return response(res, status.DATA_AVAILABLE, 200,
           data
           );
      }catch(err){
        console.log(err);
          return response(res, status.DATA_AVAILABLE, 500,
            {
              status: false,
              message:err.message
            }
           );
      }
    }


    async getNsrAchievementYear(req,res){
      try{
         const data=await db.nsrCentralTargetModel.findAll({
            // attributes:['year','fin_year'],
            // order: [['year', 'DESC']]
            where:{
              is_active:1,
              // implementing_agency:user_id
            },
            include:[
              {
                model:db.zsrmMfinYearModel,
                attributes:[]
              }
            ],
            attributes: [
              [sequelize.col('m_fin_year.year'), 'year'],
              [sequelize.col('m_fin_year.fin_year'), 'fin_year'],
            ],
            group:[
              'm_fin_year.year',
              'm_fin_year.fin_year'
            ],
            order: [
              [sequelize.col('m_fin_year.year'), 'DESC']
            ],
        });
        return response(res, status.DATA_AVAILABLE, 200,data);

      }catch(err){
         console.log(err);
          return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }

    async getCropBySeason(req,res){
       try{
          const {year,season,seed_class} =req.body;
          const data=await db.nsrCentralTargetModel.findAll({
            where:{
              season:season,
              seed_class:seed_class,
              year:year,
              is_active:1,
              // implementing_agency:user_id
            },
            include:[
              {
                model:db.cropModel,
                attributes:[]
              }
            ],

            attributes:[
               [sequelize.col('m_crop.crop_code'), 'crop_code'],
               [sequelize.col('m_crop.crop_name'), 'crop_name'],
            ],
            group:[
              'm_crop.crop_name',
              'm_crop.crop_code'
            ],
             order: [
               [sequelize.col('m_crop.crop_name'), 'ASC']
            ]
          })
           return response(res, status.DATA_AVAILABLE, 200,data);


        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
        }
    }

    async getNsrAchivementVarietyList(req,res){
       try{
         const {year,season,seed_class,crop_code} =req.body;
         const whereCondition={
           season:season,
            seed_class:seed_class,
            year:year,
            crop_code:crop_code,
            is_active:1,
         };
            const data=await db.nsrCentralTargetModel.findAll({
              where:whereCondition,
              include:[
                {
                  model:db.varietyModel,
                  attributes:[]
                }
              ],
              attributes:[
                [sequelize.col('m_crop_variety.variety_code'), 'variety_code'],
                [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
              ],
               group:[
              'm_crop_variety.variety_name',
              'm_crop_variety.variety_code'
            ],
            order: [
               [sequelize.col('m_crop_variety.variety_name'), 'ASC']
            ]
            })
          return response(res, status.DATA_AVAILABLE, 200,data);
        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
        }
    }

    async deleteNsrAchivementData(req,res){
        try {
        const { id } = req.query;

        if (!id) {
           return response(res, status.DATA_NOT_AVAILABLE, 400,
            {
               status: false,
              message:"ID not found"
            }
           );
        }

        const result = await db.nsrAchievementModel.update(
          { is_active: 0 },
          {
            where: { id }
          }
        );

        if (result[0] === 0) {
           return response(res, status.DATA_NOT_AVAILABLE, 400,
            {
              status: false,
              message: "Record not found"
            }
           );
        }
         return response(res, status.DATA_AVAILABLE, 200,
            {
              status: true,
              message:"Record deleted successfully"
            }
           );

      } catch (err) {
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
          {
            status: false,
            message:err.message
          }
          );
      }
    }

    async getDacTargetFormCentreTarget(req,res){
      try{
        const {year,seed_class,season,crop_code,variety_code}=req.body;
        const whereCondition={
          is_active:1,
          year:year,
          seed_class:seed_class,
          season:season,
          crop_code:crop_code,
          variety_code:variety_code
        };
         const data=await db.nsrCentralTargetModel.findOne({
          where:whereCondition,
          attributes:['qty_target']
         })
           return response(res, status.DATA_AVAILABLE, 200,data);
      }catch(err){
          console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }

    async addNsrAchivementData(req,res){
       try {
       const user_id = req.body.loginedUserid.id;
        const {year,city_code,seed_class,season,duration,crop_code,variety_code,qty_reversed_saar,qty_seed_storage,reason,storage_location} = req.body;
        const condition = {year,seed_class,season,crop_code,variety_code};
        const exists = await db.nsrAchievementModel.findOne({
          where:
          {
            ...condition,
            is_active:1

          }
        });
        if (exists) {
           return response(res, status.DATA_NOT_AVAILABLE, 203,{
            status: false,
            message: "Record already exists in this variety"
          });
        }
        const data = await db.nsrAchievementModel.create({
          ...condition,
          city_code,
          user_id:user_id,
          duration,
          qty_reversed_saar,
          qty_seed_storage,
          reason,
          storage_location
        });
        return response(res, status.DATA_AVAILABLE, 201,data);
      } catch (err) {
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }

    async editNsrAchivementData(req,res){
      try {
        const user_id = req.body.loginedUserid.id;
          const {id,year,city_code,seed_class,season,duration,crop_code,variety_code,qty_reversed_saar,qty_seed_storage,reason,storage_location} = req.body;
              const condition = {year,seed_class,season,crop_code,variety_code};
        if (!id) {
          return response(res, status.DATA_NOT_AVAILABLE, 409,{
            status: false,
            message:"ID is required"
          });
        }
        const exists = await db.nsrAchievementModel.findOne({
          where: {
           ...condition,
           is_active:1,
            id: { [Op.ne]: id }  
          }
        });

        if (exists) {
           return response(res, status.DATA_NOT_AVAILABLE, 203,{
            status: false,
            message: "Record already exists in this variety"
          });
        }

        const result = await db.nsrAchievementModel.update(
          {
             ...condition,
             user_id:user_id,
             city_code,
            duration,
            qty_reversed_saar,
            qty_seed_storage,
            reason,
            storage_location
          },
          {
            where: { id }
          }
        );

        if (result[0] === 0) {
         return response(res, status.DATA_NOT_AVAILABLE, 404,{
          status: false,
          message: "Record not found"
        });
        }

         return response(res, status.DATA_AVAILABLE, 201,{
          status: true,
          message:"Data updated successfully"
        });

    
      } catch (err) {
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }

    async getNsrAchievementList(req,res){
      try{
         const user_id = req.body.loginedUserid.id;
          const {year,seed_class,season,crop_code,variety_code}=req.body;
          const whereCondition={
            is_active:1,
            user_id:user_id
          };
          if(year){
            whereCondition['year']=year;
          }
          if(seed_class){
            whereCondition['seed_class']=seed_class;
          }
          if(season){
            whereCondition['season']=season;
          }
          if(variety_code){
            whereCondition['variety_code']=variety_code;
          }
          if(crop_code){
            whereCondition['crop_code']=crop_code;
          }
        const data=await db.nsrAchievementModel.findAll({
          where:{
            ...whereCondition,
            user_id:user_id,
            is_active:1
          },  
          include: [
            {
              model:db.seasonModel,
              attributes:['season']
            },
            {
              model:db.districtModel,
              attributes:['district_name']
            },
            {
              model:db.cityModel,
              attributes:['city_name']
            },
            {
              model:db.zsrmMfinYearModel,
              attributes:['fin_year']
            },
            {
              model: db.cropModel,
              attributes:['crop_code','crop_name']
            },
            {
              model: db.varietyModel,
              attributes:['variety_name','variety_code']
            }
          ],
          order: [
            ['updated_at', 'DESC']  
          ],
          raw:true
        })
        return response(res, status.DATA_AVAILABLE, 200,data);

      }catch(err){
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }
    async getStorageLocationDistrict(req,res){
      try{
        const user_id = req.body.loginedUserid.id;
      const data = await db.nsrStorageLocationDetailsModel.findAll({
        where:{
          is_active:1,
          user_id:user_id
        },
        attributes: [
          [sequelize.col('m_district.district_code'), 'district_code'],
          [sequelize.col('m_district.district_name'), 'district_name']
        ],
        include: [
          {
            model: db.districtModel,
            attributes: []  
          }
        ],
        group: [
          'm_district.district_code',
          'm_district.district_name'
        ],
        raw: true
      });

        return response(res,status.DATA_AVAILABLE,200,data);


      }catch(err){
        console.log(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }
    async getCityListByDistrict(req,res){
      try{
        const user_id = req.body.loginedUserid.id;
        const {district_code}=req.query;

       const data = await db.nsrStorageLocationDetailsModel.findAll({
          where: {
            is_active:1,
            user_id:user_id,
            district_code: district_code
          },
          include: [
            {
              model: db.cityModel,
              attributes: [] 
            }
          ],
          attributes: [
            [sequelize.col('m_city.city_name'), 'city_name'],
            'city_code',
            'owner',
            'address'
          ],
          raw: true
        });
        return response(res,status.DATA_AVAILABLE,200,data);

      }catch(err){
        console.log(err);
        return response(res,status.DATA_NOT_AVAILABLE,500,err.message);
      }
    }


    async getStateList(req,res){
      try{
        const data=await db.stateModel.findAll({

          attributes:['state_name','state_code']
        });
        return response(res, status.DATA_AVAILABLE, 200,data);
      }catch(err){
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }

    async getDistrictByState(req,res){
      try{
        const {state_code}=req.query;
        const data=await db.districtModel.findAll({
          where:{
            state_code:state_code
          },
          attributes:['district_name','district_code']
        });
        return response(res, status.DATA_AVAILABLE, 200,data);
      }catch(err){
        console.log(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }
    async getCityByDistrict(req,res){
      try{
        const {state_code,district_code}=req.query;
        const data=await db.cityModel.findAll({
            where:{
              district_code:district_code
            },
            include:[
              {
                model:db.districtModel,
                required:true,
                attributes:['state_code'],
                where:{
                  state_code:state_code
                }
              }
            ],
            attributes:['city_name','city_code']
        });
        return response(res, status.DATA_AVAILABLE, 200,data);

      }catch(err){
         console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }

    async addStorageLocationData(req,res){
      try{
         const user_id = req.body.loginedUserid.id;
        const {year,state_code,district_code,city_code,address,owner,storage_capacity,
          maintenance_status,cut_off_date_adherence
          ,incharge_office_name,incharge_office_designation,incharge_office_contact
        }= req.body;

        const condition = {year,state_code,district_code,city_code};
        const exists = await db.nsrStorageLocationDetailsModel.findOne({
          where:{
            ...condition,
            is_active:1,
            user_id:user_id

          }
        });
        if (exists) {
           return response(res, status.DATA_NOT_AVAILABLE,203,{
            status: false,
            message: "Record already exists in this variety"
          });
        }
        const data = await db.nsrStorageLocationDetailsModel.create({
          ...condition,
          user_id:user_id,
         address,owner,storage_capacity,
         maintenance_status,
         cut_off_date_adherence,
         incharge_office_name,
         incharge_office_designation,
         incharge_office_contact
        });
        return response(res, status.DATA_AVAILABLE, 201,data);

      }catch(err){
        console.log(err)
         return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }

    async editStorageLocationData(req,res){
      try{
         const user_id = req.body.loginedUserid.id;
          const {id,year,state_code,district_code,city_code,address,owner,storage_capacity, incharge_office_name,
            maintenance_status,cut_off_date_adherence,
         incharge_office_designation,
         incharge_office_contact}= req.body;
          const condition = {year,state_code,district_code,city_code};
          if (!id) {
            return response(res, status.DATA_NOT_AVAILABLE, 409,{
              status: false,
              message:"ID is required"
            });
          }
          const exists = await db.nsrStorageLocationDetailsModel.findOne({
            where: {
              is_active:1,
              user_id:user_id,
            ...condition,
              id: { [Op.ne]: id }  
            } 
          });

          if (exists) {
            return response(res, status.DATA_NOT_AVAILABLE, 203,{
              status: false,
              message: "Record already exists in this variety"
            });
          }

          const result = await db.nsrStorageLocationDetailsModel.update(
            {
              ...condition,
              user_id:user_id,
               address,owner,storage_capacity,
               maintenance_status,cut_off_date_adherence,
                incharge_office_name,
                incharge_office_designation,
                incharge_office_contact
            },
            {
              where: { id }
            }
          );

          if (result[0] === 0) {
            return response(res, status.DATA_NOT_AVAILABLE, 404,{
              status: false,
              message: "Record not found"
            });
          }

         return response(res, status.DATA_AVAILABLE, 201,{
          status: true,
          message:"Data updated successfully"
        });
      }catch(err){
        console.log(err);
         return response(res, status.DATA_NOT_AVAILABLE, 500,err.message);
      }
    }
    async deleteStorageLocationData(req,res){
      try {
        const { id } = req.query;
        if (!id) {
           return response(res, status.DATA_NOT_AVAILABLE, 400,
            {
               status: false,
              message:"ID not found"
            }
           );
        }
        const result = await db.nsrStorageLocationDetailsModel.update(
          { is_active: 0 },
          {
            where: { id }
          }
        );
        if (result[0] === 0) {
           return response(res, status.DATA_NOT_AVAILABLE, 400,
            {
              status: false,
              message: "Record not found"
            }
           );
        }
         return response(res, status.DATA_AVAILABLE, 200,
            {
              status: true,
              message:"Record deleted successfully"
            }
           );

      } catch (err) {
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
          {
            status: false,
            message:err.message
          }
          );
      }
    }

    async getStorageLocationList(req,res){
      try{
        const user_id = req.body.loginedUserid.id;
        const {year,state_code,district_code,city_code}=req.body;
        const whereCondition={};
          whereCondition['year']=year;
        if(state_code){
          whereCondition['state_code']=state_code;
        }
        if(district_code){
          whereCondition['district_code']=district_code;
        }
        if(city_code){
          whereCondition['city_code']=city_code;
        }

        const data=await db.nsrStorageLocationDetailsModel.findAll({
          where:{
            is_active:1,
            user_id:user_id,
            ...whereCondition
          },
          include:[
            {
              model:db.zsrmMfinYearModel,
              attributes:['fin_year']
            },
            {
              model:db.Designation,
              attributes:['name']
            },
            {
              model:db.stateModel,
              attributes:['state_name']
            },
             {
              model:db.districtModel,
              attributes:['district_name']
            },
            {
              model:db.cityModel,
              attributes:['city_name']
            },
            {
              model:db.Designation,
              attributes:['name']
            }
          ],
          raw:true
        });
        return response(res, status.DATA_NOT_AVAILABLE,200,data);

      }catch(err){
        console.log(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,{status: false,message:err.message});

      }
    }

    async getDeginationList(req,res){
      try{
        const data=await db.Designation.findAll({
          attributes:['name','id']
        });
        return response(res, status.DATA_AVAILABLE, 200,data);
      }catch(err){
         console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
          {
            status: false,
            message:err.message
          }
          );
      }
    }

    async addTransportAndPackingCharges(req,res){
      try{
          const user_id = req.body.loginedUserid.id;
        const {year,transportation_charges,packing_charges}= req.body;
         const condition = {year};
        const exists = await db.nsrTransportAndPackingChargeModel.findOne({
          where:{
            ...condition,
            is_active:1,
            user_id:user_id

          }
        });
        if (exists) {
           return response(res, status.DATA_NOT_AVAILABLE,203,{
            status: false,
            message: "Record already exists in this Year" 
          });
        }
        const data = await db.nsrTransportAndPackingChargeModel.create({
          ...condition,
          transportation_charges,
          packing_charges,
          user_id:user_id
        });
        return response(res, status.DATA_AVAILABLE, 201,data);
      }catch(err){
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
          {
            status: false,
            message:err.message
          }
          );
      }
    }


    async editTransportAndPackingCharges(req,res){
      try{
         const user_id = req.body.loginedUserid.id;
          const {id,year,transportation_charges,packing_charges}= req.body;
          const condition = {year};
          if (!id) {
            return response(res, status.DATA_NOT_AVAILABLE, 409,{
              status: false,
              message:"ID is required"
            });
          }
          const exists = await db.nsrTransportAndPackingChargeModel.findOne({
            where: {
              is_active:1,
              user_id:user_id,
            ...condition,
              id: { [Op.ne]: id }  
            }
          });

          if (exists) {
            return response(res, status.DATA_NOT_AVAILABLE, 203,{
              status: false,
              message: "Record already exists in this Year"
            });
          }

          const result = await db.nsrTransportAndPackingChargeModel.update(
            {
              ...condition,
              transportation_charges,packing_charges,
              user_id:user_id
            },
            {
              where: { id }
            }
          );

          if (result[0] === 0) {
            return response(res, status.DATA_NOT_AVAILABLE, 404,{
              status: false,
              message: "Record not found"
            });
          }

         return response(res, status.DATA_AVAILABLE, 201,{
          status: true,
          message:"Data updated successfully"
        });

      }catch(err){
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
          {
            status: false,
            message:err.message
          }
          );
      }
    }

    async deleteTransportAndPackingCharges(req,res){
      try{
          const { id } = req.query;
        if (!id) {
           return response(res, status.DATA_NOT_AVAILABLE, 400,
            {
               status: false,
              message:"ID not found"
            }
           );
        }
        const result = await db.nsrTransportAndPackingChargeModel.update(
          { is_active: 0 },
          {
            where: { id }
          }
        );
        if (result[0] === 0) {
           return response(res, status.DATA_NOT_AVAILABLE, 400,
            {
              status: false,
              message: "Record not found"
            }
           );
        }
         return response(res, status.DATA_AVAILABLE, 200,
            {
              status: true,
              message:"Record deleted successfully"
            }
           );

      }catch(err){
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
            {
              status: false,
              message:err.message
            }
          );
      }
    }

    async getTransportAndPackingCharges(req,res){
      try{
         const user_id = req.body.loginedUserid.id;
         const {year}=req.body;
         const whereCondition={
          is_active:1,
          user_id:user_id
         }
         if(year){
          whereCondition['year']=year;
         }
          const result = await db.nsrTransportAndPackingChargeModel.findAll({
            where:whereCondition,
            include:[
              {
                model:db.zsrmMfinYearModel,
                attributes:['fin_year']
              }
            ],
            raw:true
          });
           return response(res, status.DATA_AVAILABLE, 200,result);
      }catch(err){
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
          {
            status: false,
            message:err.message
          }
          );
      }
    }




    async getNsrMaintenenceClaimYear(req,res){
      try{
        const user_id = req.body.loginedUserid.id;
        const data=await db.nsrAchievementModel.findAll({
            where:{
              is_active:1,
              user_id:user_id
            },
            include:[
              {
                model:db.zsrmMfinYearModel,
                attributes:[]
              }
            ],
            attributes: [
              [sequelize.col('m_fin_year.year'), 'year'],
              [sequelize.col('m_fin_year.fin_year'), 'fin_year'],
            ],
            group:[
              'm_fin_year.year',
              'm_fin_year.fin_year'
            ],
            order: [
              [sequelize.col('m_fin_year.year'), 'DESC']
            ],
        });
        return response(res, status.DATA_AVAILABLE, 200,data);
      }catch(err){
        console.log(err);
          return response(res, status.DATA_NOT_AVAILABLE, 500,
            {
              status: false,
              message:err.message
            }
          );

      }
    }

  
    async getCropByYearSeasonSeedClass(req, res) {
      try {
        const user_id = req.body.loginedUserid.id;
        const { year, season, seed_class } = req.body;
        const data = await db.nsrAchievementModel.findAll({
          where: {
            year,
            season,
            seed_class,
            user_id,
            is_active: 1
          },
          include: [
            {
              model: db.cropModel,
              attributes: [] 
            }
          ],
          attributes: [
            [sequelize.col('m_crop.crop_code'), 'crop_code'],
            [sequelize.col('m_crop.crop_name'), 'crop_name']
          ],
          group: [
            'm_crop.crop_code',
            'm_crop.crop_name'
          ],
          raw: true
        });

        return response(res, status.DATA_AVAILABLE, 200, data);

      } catch (err) {
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500, {
          status: false,
          message: err.message
        });
      }
    }
    async getVarietiesByCrop(req,res){
      try{
         const user_id = req.body.loginedUserid.id;
         const { year, season, seed_class,crop_code } = req.body;
        const data= await db.nsrAchievementModel.findAll({
          where:{
            year:year,
            season:season,
            seed_class:seed_class,
            crop_code:crop_code,
            is_active:1,
            user_id:user_id
          },
          include:[
            {
              model:db.varietyModel,
              attributes:[]
            }
          ],
          // attributes: [
          //   [sequelize.col('m_crop_variety.variety_code'), 'variety_code'],
          //   [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
          //   'qty_seed_storage'
          // ],
           attributes: [
            [sequelize.col('m_crop_variety.variety_code'), 'variety_code'],
            [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
            [
              sequelize.fn('SUM', sequelize.col('qty_seed_storage')),
              'qty_seed_storage'
            ]
          ],

          group: [
            'm_crop_variety.variety_code',
            'm_crop_variety.variety_name'
          ],
           raw: true
        });
           return response(res, status.DATA_AVAILABLE, 200, data);


      }catch(err){
        console.log(err);
        return res.response(res,status.DATA_NOT_AVAILABLE,500,data);
      }
    }

    async getTargetQty(req,res){
      try{
         const user_id = req.body.loginedUserid.id;
        const { year, season, seed_class,crop_code,variety_code } = req.body;
        const data=await db.nsrCentralTargetModel.findOne({
          where:{
            year:year,
            season:season,
            seed_class:seed_class,
            crop_code:crop_code,
            variety_code:variety_code,
             implementing_agency:user_id,
            is_active:1
          },
          attributes:['qty_target']

        });

         const nsrActualStorage=await db.nsrAchievementModel.findOne({
          where:{
            year:year,
            season:season,
            seed_class:seed_class,
            crop_code:crop_code,
            variety_code:variety_code,
            is_active:1
          },
          attributes:['qty_seed_storage']
        });

        const nsrPackingCharges=await db.nsrTransportAndPackingChargeModel.findOne({
          where:{
             year:year,
            is_active:1,
            user_id:user_id
          },
          attributes:['transportation_charges','packing_charges']
        })
        return response(res,status.DATA_AVAILABLE,200,{qty_target:data?.qty_target,
          qty_seed_storage:nsrActualStorage?.qty_seed_storage,
          packaging_data:nsrPackingCharges})


      }catch(err){
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500, {
          status: false,
          message: err.message
        });
      }
    }

    async addMaintenanceClaim(req,res){
      try{
        const user_id = req.body.loginedUserid.id;
       const {crop_code,insurance_of_seed_storage,maintenance_cost_claim,
            transportation_processing_charges,sale_price,season,packing_charges,
            seed_class,storage_losses,period_of_storage,
            variety_code,year}= req.body;
        const condition = {year,season,seed_class,crop_code,variety_code};
        const exists = await db.nsrMaintenanceClaimModel.findOne({
          where:{
            ...condition,
            is_active:1,
            user_id:user_id

          }
        });
        if (exists) {
           return response(res, status.DATA_NOT_AVAILABLE,203,{
            status: false,
            message: "Record already exists in this variety"
          });
        }
        const data = await db.nsrMaintenanceClaimModel.create({
          ...condition,
            insurance_of_seed_storage,
            maintenance_cost_claim,
            transportation_processing_charges,
            sale_price,storage_losses,
            period_of_storage,
            packing_charges,
            user_id:user_id
        });
        return response(res, status.DATA_AVAILABLE, 201,data);

      }catch(err){
        console.log(err);
        return response(res,status.DATA_NOT_AVAILABLE,500,err);
      }
    }
    async editMaintenanceClaim(req,res){
      try{
        const user_id = req.body.loginedUserid.id;
           const {id,crop_code,insurance_of_seed_storage,maintenance_cost_claim,
             transportation_processing_charges,sale_price,season,
             seed_class,storage_losses,period_of_storage,packing_charges,
             variety_code,year}= req.body;
           const condition = {year,season,seed_class,crop_code,variety_code};
 
           if (!id) {
             return response(res, status.DATA_NOT_AVAILABLE, 409,{
               status: false,
               message:"ID is required"
             });
           }
           const exists = await db.nsrMaintenanceClaimModel.findOne({
             where: {
               is_active:1,
               user_id:user_id,
             ...condition,
               id: { [Op.ne]: id }  
             }
           });
 
           if (exists) {
             return response(res, status.DATA_NOT_AVAILABLE, 203,{
               status: false,
               message: "Record already exists in this variety"
             });
           }
 
           const result = await db.nsrMaintenanceClaimModel.update(
             {
                ...condition,
               insurance_of_seed_storage,
               maintenance_cost_claim,
               transportation_processing_charges,
               sale_price,storage_losses,
               period_of_storage,
               packing_charges,
               user_id:user_id
             },
             {
               where: { id }
             }
           );
 
           if (result[0] === 0) {
             return response(res, status.DATA_NOT_AVAILABLE, 404,{
               status: false,
               message: "Record not found"
             });
           }
 
          return response(res, status.DATA_AVAILABLE, 201,{
           status: true,
           message:"Data updated successfully"
         });

      }catch(err){
         console.log(err);
        return response(res,status.DATA_NOT_AVAILABLE,500,err);
      }
    }

    async deleteMaintenanceClaim(req,res){
      try{
          const { id } = req.query;
          if (!id) {
            return response(res, status.DATA_NOT_AVAILABLE, 400,
              {
                status: false,
                message:"ID not found"
              }
            );
          }
          const result = await db.nsrMaintenanceClaimModel.update(
            { is_active: 0 },
            {
              where: { id }
            }
          );
          if (result[0] === 0) {
            return response(res, status.DATA_NOT_AVAILABLE, 400,
              {
                status: false,
                message: "Record not found"
              }
            );
          }
          return response(res, status.DATA_AVAILABLE, 200,
              {
                status: true,
                message:"Record deleted successfully"
              }
            );
      }catch(err){
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
            {
              status: false,
              message:err.message
            }
          );
      }
    }

    async getMaintenanceClaim(req,res){
      try{
        const user_id = req.body.loginedUserid.id;
        const {year,season,crop_code,seed_class,variety_code}=req.body;
        const whereCondition={};
        if(year){
          whereCondition['year']=year;
        }
        if(season){
          whereCondition['season']=season;
        }
        if(crop_code){
          whereCondition['crop_code']=crop_code;
        }
        if(seed_class){
          whereCondition['seed_class']=seed_class;
        }
        if(variety_code){
          whereCondition['variety_code']=variety_code;
        }
        const data=await db.nsrMaintenanceClaimModel.findAll({
          where:{
            ...whereCondition,
            is_active:1,
            user_id:user_id
          },
          include:[
            {
              model:db.zsrmMfinYearModel,
              attributes:['fin_year']
            },
            {
              model:db.seasonModel,
              attributes:['season']
            },
             {
              model:db.cropModel,
              attributes:['crop_name']
            },
            {
              model:db.varietyModel,
              attributes:['variety_name']
            }
          ],
          raw:true
        });
           return response(res, status.DATA_AVAILABLE, 200,data);
      }catch(err){
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
            {
              status: false,
              message:err.message
            }
          );
      }
    }

    async getNsrDisposalYear(req,res){
      try{
         const user_id = req.body.loginedUserid.id;
         const data=await db.nsrAchievementModel.findAll({
            where:{
              is_active:1,
              user_id:user_id
            },
            include:[
              {
                model:db.zsrmMfinYearModel,
                attributes:[]
              }
            ],
            attributes: [
              [sequelize.col('m_fin_year.year'), 'year'],
              [sequelize.col('m_fin_year.fin_year'), 'fin_year'],
            ],
            group:[
              'm_fin_year.year',
              'm_fin_year.fin_year'
            ],
            order: [
              [sequelize.col('m_fin_year.year'), 'DESC']
            ],
        });
        return response(res, status.DATA_AVAILABLE, 200,data);
      }catch(err){
        return response(res, status.DATA_NOT_AVAILABLE, 500,
            {
              status: false,
              message:err.message
            }
          );
      }
    }
    async getNsrDisposalCrop(req,res){
      try{
        const user_id = req.body.loginedUserid.id;
        const { year, season, seed_class } = req.body;
        const data = await db.nsrAchievementModel.findAll({
          where: {
            year,
            season,
            seed_class,
            user_id,
            is_active: 1
          },
          include: [
            {
              model: db.cropModel,
              attributes: [] 
            }
          ],
          attributes: [
            [sequelize.col('m_crop.crop_code'), 'crop_code'],
            [sequelize.col('m_crop.crop_name'), 'crop_name']
          ],
          group: [
            'm_crop.crop_code',
            'm_crop.crop_name'
          ],
          raw: true
        });

        return response(res, status.DATA_AVAILABLE, 200, data);
      }catch(err){
         console.error(err);
          return response(res, status.DATA_NOT_AVAILABLE, 500,
              {
                status: false,
                message:err.message
              }
            );
      }
    }

    async getNsrDisposalVariety(req,res){
      try{
         const { year, season, seed_class,crop_code } = req.body;
          const user_id = req.body.loginedUserid.id;
       const data = await db.nsrAchievementModel.findAll({
          where: {
            year: year,
            season: season,
            seed_class: seed_class,
            crop_code: crop_code,
            is_active: 1,
            user_id: user_id
          },

          include: [
            {
              model: db.varietyModel,
              attributes: []
            }
          ],

          attributes: [
            [sequelize.col('m_crop_variety.variety_code'), 'variety_code'],
            [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
            [
              sequelize.fn('SUM', sequelize.col('qty_seed_storage')),
              'qty_seed_storage'
            ]
          ],

          group: [
            'm_crop_variety.variety_code',
            'm_crop_variety.variety_name'
          ],
          raw: true
        });
        return response(res, status.DATA_AVAILABLE, 200, data);
      }catch(err){
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
            {
              status: false,
              message:err.message
            }
          );
      }
    }

    async getNsrDisposalDistrict(req,res){
      try{
        const user_id = req.body.loginedUserid.id;
        const { year, season, seed_class,crop_code,variety_code } = req.body;
        const  data= await db.nsrAchievementModel.findAll({
          where:{
            year:year,
            season:season,
            seed_class:seed_class,
            crop_code:crop_code,
            variety_code:variety_code,
            is_active:1,
            user_id:user_id
          },
          include:[
            {
              model:db.districtModel,
              attributes:[]
            }
          ],
          attributes:[
            [sequelize.col('m_district.district_name'), 'district_name'],
            [sequelize.col('m_district.district_code'), 'district_code']
          ],
          group: [
            'm_district.district_name',
            'm_district.district_code'
          ],
           raw: true
        });
        return response(res, status.DATA_AVAILABLE, 200, data);
      }catch(err){
         console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
            {
              status: false,
              message:err.message
            }
          );
      }
    }

    async getNsrDisposalCity(req,res){
      try{
         const user_id = req.body.loginedUserid.id;
          const { year, season, seed_class,crop_code,variety_code,storage_location_dist } = req.body;
           const data= await db.nsrAchievementModel.findAll({
          where:{
            year:year,
            season:season,
            seed_class:seed_class,
            crop_code:crop_code,
            variety_code:variety_code,
            storage_location:storage_location_dist,
            is_active:1,
            user_id:user_id
          },
          include:[
            {
              model:db.cityModel,
              attributes:[]
            }
          ],
          attributes: [
            [sequelize.col('m_city.city_code'), 'city_code'],
            [sequelize.col('m_city.city_name'), 'city_name'],
            [
              sequelize.fn('SUM', sequelize.col('qty_seed_storage')),
              'qty_seed_storage'
            ]
            // 'qty_seed_storage'
          ],
          group: [
            'm_city.city_code',
            'm_city.city_name'
          ],
           raw: true
        });
        return response(res, status.DATA_AVAILABLE, 200, data);

      }catch(err){
         console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
            {
              status: false,
              message:err.message
            }
          );
      }
    }

    async getNsrIndentingAgency(req,res){
      try{

        const data=await db.userModel.findAll({
            where:{
              user_type:"IN",
              type:'state',
              is_active:1
            },
            attributes:[
              'id',
              'name'
            ],
            order: [['name', 'ASC']]
          }
         
        );
        return response(res, status.DATA_AVAILABLE, 200, data);
      }catch(err){
        console.log(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500,
            {
              status: false,
              message:err.message
            }
          );
      }
    }
    async addDisposalData(req, res) {
      const t = await db.sequelize.transaction();
      try {
        const user_id = req.body.loginedUserid.id;
        const {
          year,
          seed_class,
          season,
          crop_code,
          variety_code,
          storage_location_dist,
          city_code,
          // sscid,
          indenting_agency,
          qty_seed_indented,
          qty_aprroved_dac_supply,
          actual_qty_seed_supplied,
          balance_qty_seed,
           disposal_mode_sold,
          disposal_mode_condemned,
          reason
        } = req.body;


          const sscList =await db.nsrAchievementModel.findOne({
          where:{
            year:year,
            seed_class:seed_class,
            season:season,
            crop_code:crop_code,
            variety_code:variety_code,
            storage_location:storage_location_dist,
            city_code:city_code
          }
        });

      if(!sscList){
          await t.rollback();
          return response(res, status.DATA_NOT_AVAILABLE, 409, {
            status: false,
            message: "ID is required"
          });
      }

      const condition={
        sscid:sscList.id
      };
        const exists = await db.nsrDisposalSeedDetailsModel.findOne({
          where: {
            ...condition,
            is_active: 1,
            user_id: user_id
          },
          transaction: t
        });

        if (exists) {
          await t.rollback();
          return response(res, status.DATA_NOT_AVAILABLE, 203, {
            status: false,
            message: "Record already exists in this variety"
          });
        }

        const data = await db.nsrDisposalSeedDetailsModel.create({
          ...condition,
          indenting_agency,
          qty_seed_indented,
          qty_aprroved_dac_supply,
          actual_qty_seed_supplied,
          disposal_mode_sold,
          disposal_mode_condemned,
          reason,
          user_id: user_id
        }, { transaction: t });

        await db.nsrAchievementModel.update(
          {
            qty_of_balanced_seed: balance_qty_seed
          },
          {
            where: {id:sscList.id},
            transaction: t
          }
        );

        await t.commit();

        return response(res, status.DATA_AVAILABLE, 201, data);

      } catch (err) {
        await t.rollback();
        console.error(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500, {
          status: false,
          message: err.message
        });
      }
    }

    async editDisposalData(req, res) {
      const t = await db.sequelize.transaction();
      try {
        const user_id = req.body.loginedUserid.id;
        const {
          // sscid,
          year,
          seed_class,
          season,
          crop_code,
          variety_code,
          storage_location_dist,
          city_code,

          id,
          indenting_agency,
          qty_seed_indented,
          qty_aprroved_dac_supply,
          actual_qty_seed_supplied,
          balance_qty_seed,
          disposal_mode_sold,
          disposal_mode_condemned,
          reason
        } = req.body;

        const sscList =await db.nsrAchievementModel.findOne({
          where:{
            year:year,
            seed_class:seed_class,
            season:season,
            crop_code:crop_code,
            variety_code:variety_code,
            storage_location:storage_location_dist,
            city_code:city_code
          }
        });

      if(!sscList){
          await t.rollback();
          return response(res, status.DATA_NOT_AVAILABLE, 409, {
            status: false,
            message: "ID is required"
          });
      }

      const condition={
        sscid:sscList.id
      }


        if (!id) {
          await t.rollback();
          return response(res, status.DATA_NOT_AVAILABLE, 409, {
            status: false,
            message: "ID is required"
          });
        }

        const exists = await db.nsrDisposalSeedDetailsModel.findOne({
          where: {
            is_active: 1,
            user_id: user_id,
            ...condition,
            id: { [Op.ne]: id }
          },
          transaction: t
        });

        if (exists) {
          await t.rollback();
          return response(res, status.DATA_NOT_AVAILABLE, 203, {
            status: false,
            message: "Record already exists in this variety"
          });
        }

        const result = await db.nsrDisposalSeedDetailsModel.update(
          {
            ...condition,
            indenting_agency,
            qty_seed_indented,
            qty_aprroved_dac_supply,
            actual_qty_seed_supplied,
            balance_qty_seed,
            disposal_mode_sold,
            disposal_mode_condemned,
            reason,
            user_id: user_id
          },
          {
            where: { id },
            transaction: t
          }
        );

        if (result[0] === 0) {
          await t.rollback();
          return response(res, status.DATA_NOT_AVAILABLE, 404, {
            status: false,
            message: "Record not found"
          });
        }
        await db.nsrAchievementModel.update(
          {
            qty_of_balanced_seed: balance_qty_seed
          },
          {
            where: {id:sscList.id},
            transaction: t
          }
        );
        await t.commit();
        return response(res, status.DATA_AVAILABLE, 200, {
          status: true,
          message: "Data updated successfully"
        });

      } catch (err) {
        await t.rollback();
        console.error(err);

        return response(res, status.DATA_NOT_AVAILABLE, 500, {
          status: false,
          message: err.message
        });
      }
    }

    async deleteDisposalData(req, res) {
      const t = await db.sequelize.transaction();
      try {
        const { id } = req.query;

        if (!id) {
          await t.rollback();
          return response(res, status.DATA_NOT_AVAILABLE, 400, {
            status: false,
            message: "ID not found"
          });
        }

        const data = await db.nsrDisposalSeedDetailsModel.findOne({
          where: { id, is_active: 1 },
          attributes: ['sscid'],
          transaction: t
        });

        if (!data) {
          await t.rollback();
          return response(res, status.DATA_NOT_AVAILABLE, 404, { 
            status: false,
            message: "Record not found"
          });
        }

        const { sscid } = data;

        const result = await db.nsrDisposalSeedDetailsModel.update(
          { is_active: 0 },
          {
            where: { id },
            transaction: t
          }
        );

        if (result[0] === 0) {
          await t.rollback();
          return response(res, status.DATA_NOT_AVAILABLE, 400, {
            status: false,
            message: "Delete failed"
          });
        }


        await db.nsrAchievementModel.update(
          {
            qty_of_balanced_seed: 0
          },
          {
            where: { id:sscid },
            transaction: t
          }
        );

        await t.commit();

        return response(res, status.DATA_AVAILABLE, 200, {
          status: true,
          message: "Record deleted successfully"
        });

      } catch (err) {
        await t.rollback();
        console.error(err);

        return response(res, status.DATA_NOT_AVAILABLE, 500, {
          status: false,
          message: err.message
        });
      }
    }

  async getDisposalData(req, res) {
    try {
       const user_id = req.body.loginedUserid.id;
      const {year,seed_class,season,variety_code,city_code,crop_code,storage_location_dist}=req.body;
      const whereCondition = {
        ...(year && { year }),
        ...(seed_class && { seed_class }),
        ...(season && { season }),
        ...(variety_code && { variety_code }),
        ...(storage_location_dist && { storage_location: storage_location_dist }),
        ...(city_code && { city_code }),
        ...(crop_code && { crop_code }),
      };


      
      const data = await db.nsrDisposalSeedDetailsModel.findAll({
        where: { is_active: 1,user_id:user_id },
        include: [
          {
            model: db.nsrAchievementModel,
            required: true,
            attributes: ['year', 'seed_class', 'crop_code', 'variety_code',
               'storage_location', 'city_code','qty_of_balanced_seed'],
             where:whereCondition,
            include: [
              {
                model: db.seasonModel,
                attributes: ['season','season_code']
              },
              {
                model: db.zsrmMfinYearModel,
                attributes: ['fin_year'],
               
              },
              {
                model: db.cropModel,
                attributes: ['crop_code', 'crop_name']
              },
              {
                model: db.varietyModel,
                attributes: ['variety_name', 'variety_code']
              },
              {
                 model: db.districtModel,
                attributes: ['district_name', 'district_code']
              },
              {
                 model: db.cityModel,
                attributes: ['city_name', 'city_code']
              }
            ]
          },
          {
            model:db.userModel,
            attributes:['name']
          }
        ],
        order: [
          ['updated_at', 'DESC']  
        ],
      });
      const formattedData = data.map(item => {
        const achievement = item.nsr_achievement_ssc || {};
        return {
          id:item.id,
          year: achievement.year,
          financial_year: achievement.m_fin_year?.fin_year || null,
          season_name: achievement.m_season?.season || null,
          season:achievement?.m_season?.season_code,
          seed_class: achievement?.seed_class,
          crop_code: achievement?.m_crop?.crop_code || achievement?.crop_code,
          crop_name: achievement?.m_crop?.crop_name || null,
          variety_code: achievement.m_crop_variety?.variety_code || achievement?.variety_code,
          variety_name: achievement?.m_crop_variety?.variety_name || null,
          district_code: achievement?.m_district?.district_code,
          district_name: achievement?.m_district?.district_name,
          city_code: achievement?.m_city?.city_code,
          city_name:achievement?.m_city?.city_name,
          balance_qty_seed:achievement?.qty_of_balanced_seed,
          indenting_agency:item?.indenting_agency,
          indenting_agency_name:item?.user?.name,
          qty_seed_indented:item?.qty_seed_indented,
          qty_aprroved_dac_supply:item?.qty_aprroved_dac_supply,
          actual_qty_seed_supplied:item?.actual_qty_seed_supplied,
          disposal_mode_sold:item?.disposal_mode_sold,
          disposal_mode_condemned:item?.disposal_mode_condemned,
          sscid:item.sscid,
          reason:item.reason,
          item
        };
      });
      return response(res, status.DATA_AVAILABLE, 200, formattedData);
    } catch (err) {
      console.error(err);
      return response(res, status.DATA_NOT_AVAILABLE, 500, {
        status: false,
        message: err.message
      });
    }
  }


}


module.exports = new centreTargetController;