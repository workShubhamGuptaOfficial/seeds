// module.exports = (sql, Sequelize) => {

//     const agencyDetail = sql.define('agency_details', {
//         id: {
//             type: Sequelize.INTEGER,
//             allowNull: false,
//             primaryKey: true,
//             autoIncrement: true
//         },
//         created_by: {
//             type: Sequelize.INTEGER
//         },
//         user_id: {
//             type: Sequelize.INTEGER
//         },
//         agency_name: {
//             type: Sequelize.STRING,
//         },
//         category: {
//             type: Sequelize.STRING,
//         },
//         state_id: {
//             type: Sequelize.INTEGER,
//         },
//         district_id: {
//             type: Sequelize.INTEGER
//         },
//         short_name: {
//             type: Sequelize.STRING
//         },
//         address: {
//             type: Sequelize.STRING
//         },
//         contact_person_name: {
//             type: Sequelize.STRING
//         },
//         contact_person_mobile: {
//             type: Sequelize.INTEGER
//         },
//         contact_person_designation_id: {
//             type: Sequelize.INTEGER
//         },
//         contact_person_designation:{
//             type:Sequelize.STRING
//         },
//         mobile_number: {
//             type: Sequelize.STRING
//         },
//         email: {
//             type: Sequelize.STRING
//         },
//         phone_number: {
//             type: Sequelize.STRING
//         },
//         fax_no: {
//             type: Sequelize.STRING
//         },
//         latitude: {
//             type: Sequelize.STRING
//         },
//         longitude: {
//             type: Sequelize.STRING
//         },
//         bank_name: {
//             type: Sequelize.STRING
//         },
//         bank_branch_name: {
//             type: Sequelize.STRING
//         },
//         crop_data: {
//             type: Sequelize.JSON
//         },
//         bank_account_number: {
//             type: Sequelize.STRING
//         },
//         bank_ifsc_code: {
//             type: Sequelize.STRING
//         },
//         is_active: {
//             type: Sequelize.INTEGER
//         },
//         image_url: {
//             type: Sequelize.STRING
//         },
//         name_of_insitution: {
//             type: Sequelize.STRING
//         },

//     },
//         {
//             timestamps: false,
//         })

//     return agencyDetail
// }
module.exports = (sql, Sequelize) => {

    const agencyDetail = sql.define('agency_details', {
        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        created_by: {
            type: Sequelize.INTEGER
        },
        user_id: {
            type: Sequelize.INTEGER
        },
        agency_name: {
            type: Sequelize.STRING,
        },
        category: {
            type: Sequelize.STRING,
        },
        state_id: {
            type: Sequelize.INTEGER,
        },
        district_id: {
            type: Sequelize.INTEGER
        },
        short_name: {
            type: Sequelize.STRING
        },
        address: {
            type: Sequelize.STRING
        },
        contact_person_name: {
            type: Sequelize.STRING
        },
        contact_person_mobile: {
            type: Sequelize.INTEGER 
        },
        contact_person_designation_id: {
            type: Sequelize.INTEGER
        },
        contact_person_designation:{
            type: Sequelize.STRING
        },
        mobile_number: {
            type: Sequelize.STRING
        },
        email: {
            type: Sequelize.STRING
        },
        phone_number: {
            type: Sequelize.STRING
        },
        fax_no: {
            type: Sequelize.STRING
        },
        latitude: {
            type: Sequelize.STRING
        },
        longitude: {
            type: Sequelize.STRING
        },
        bank_name: {
            type: Sequelize.STRING
        },
        bank_branch_name: {
            type: Sequelize.STRING
        },
        crop_data: {
            type: Sequelize.JSON
        },
        bank_account_number: {
            type: Sequelize.STRING
        },
        bank_ifsc_code: {
            type: Sequelize.STRING
        },
        is_active: {
            type: Sequelize.INTEGER
        },
        image_url: {
            type: Sequelize.STRING
        },
        name_of_insitution: {
            type: Sequelize.STRING
        },
        created_at: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        },
        updated_at: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        }
    },
    {
        timestamps: true, // Enable Sequelize timestamps
        createdAt: 'created_at', // Map createdAt to created_at
        updatedAt: 'updated_at', // Map updatedAt to updated_at
        underscored: true // Use snake_case naming
    });

    return agencyDetail;
};
