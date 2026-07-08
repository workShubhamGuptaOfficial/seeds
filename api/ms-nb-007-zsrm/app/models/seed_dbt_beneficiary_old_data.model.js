module.exports = (sql, Sequelize) => {

    const Seed_DBT = sql.define('seed_dbt_beneficiary_details_old_data', {
        seedbeneficiaryid: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        unique_benid: {
            type: Sequelize.CHAR(11)
        },
        fd_id: {
            type: Sequelize.STRING(20)
        },
        fd_idold: {
            type: Sequelize.STRING(20)
        },
        scheme: {
            type: Sequelize.CHAR(6)
        },
        farmer_name: {
            type: Sequelize.STRING(100)
        },
        farmer_name_local: {
            type: Sequelize.STRING(200)
        },
        father_name: {
            type: Sequelize.STRING(200)
        },
        father_husband: {
            type: Sequelize.CHAR(1)
        },
        dob: {
            type: Sequelize.DATE
        },
        age: { type: Sequelize.SMALLINT },
        cast_category: {
            type: Sequelize.INTEGER,
        },
        homeaddress: {
            type: Sequelize.STRING(300)
        },
        aadharno: {
            type: Sequelize.TEXT
        },
        aadharflag: {
            type: Sequelize.CHAR(1)
        },
        phone: {
            type: Sequelize.STRING(20)
        },
        mobileno: {
            type: Sequelize.CHAR(12)
        },
        emailid: { type: Sequelize.STRING(100) },
        gender: { type: Sequelize.CHAR(1) },
        schemespecificuniqueno: { type: Sequelize.STRING(25) },
        villagecode: {
            type: Sequelize.INTEGER,
        },
        panchayatcode: {
            type: Sequelize.INTEGER,
        },
        blockcode: {
            type: Sequelize.INTEGER,
        },
        sub_district_code: {
            type: Sequelize.INTEGER,
        },
        districtcode: { type: Sequelize.INTEGER, },
        statecode: { type: Sequelize.INTEGER, },
        pincode: {type: Sequelize.CHAR(6),},
        farmer_category: {
           type: Sequelize.STRING(10)
        },
        khastra_drag_survey_no: {
            type: Sequelize.STRING(50)
        },
        survey_khata_no: {
            type: Sequelize.STRING(50)
        },
        flag_from: {
             type: Sequelize.CHAR(1)
        },
        dbtuserid: {
             type: Sequelize.STRING(15)
        },
        ipaddress: {
             type: Sequelize.STRING(50)
        },
        consent: {
             type: Sequelize.STRING(2)
        },
        ekyc: {
             type: Sequelize.STRING(2)
        },
        ekyc_authenticationtype: {
                 type: Sequelize.CHAR(1)
        },
        deptcode: {
            type: Sequelize.INTEGER
        },
        added_by: {
            type: Sequelize.STRING(50)
        },
        added_date: {
            type: Sequelize.DATE
        },
        modify_date:{
           type: Sequelize.DATE 
        },
        modify_by: {     type: Sequelize.STRING(50)},
        id_proof_id: {
            type: Sequelize.INTEGER},
        id_proof: {type: Sequelize.STRING(50)},
        id_browse_url: {
            type: Sequelize.STRING(200)
        },
        ishandicap: {
            type: Sequelize.CHAR(1)
        },
        agencycd: {
            type: Sequelize.INTEGER,
        },
        user_level: {
            type: Sequelize.STRING(50)
        },

        //     user_id: {
        //         type: Sequelize.INTEGER
        //     },
        //     name: {
        //         type: Sequelize.STRING
        //     },
        //     village_code: {
        //         type: Sequelize.INTEGER
        //     },
        //     block_code: {
        //         type: Sequelize.INTEGER
        //     },
        //     father_name: {
        //         type: Sequelize.STRING
        //     },
        //     gender: {
        //         type: Sequelize.CHAR(1),
        //         validate: {
        //             isIn: [['M', 'F']],
        //             notEmpty: true
        //         }
        //     },
        //     cast_category_id: {
        //         type: Sequelize.INTEGER,
        //     },
        //     contact_person_mobile: {
        //         type: Sequelize.STRING
        //     },
        //     is_active: {
        //         type: Sequelize.BOOLEAN,
        //         defaultValue: true
        //     },
        //     createdAt: { type: Sequelize.DATE, field: 'created_at', default: Date.now() },
        //     updatedAt: { type: Sequelize.DATE, field: 'updated_at', default: Date.now() },
        //     //   deletedAt: { type: Sequelize.DATE, field: 'deleted_at', default: null}
    },

        {
            // freezeTableName: true
            // timezone: '+5:30'
        })

    // Seed_DBT.sync({alter:true})
    return Seed_DBT;
}
