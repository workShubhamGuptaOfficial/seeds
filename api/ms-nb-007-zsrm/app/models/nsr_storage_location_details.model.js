module.exports=(sql, Sequelize) => {
     const nsrStorageLocationDetailsModel = sql.define('nsr_storage_location', {
         id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        year: {
            type: Sequelize.INTEGER,
            allowNull: false,
        },
        state_code:{
            type:Sequelize.INTEGER,
              allowNull: false
        },
        district_code:{
            type:Sequelize.INTEGER,
            allowNull: false
        },
        city_code:{
            type:Sequelize.INTEGER,
            allowNull: false
        },
        address:{
            type:Sequelize.STRING(255),
            allowNull: false
        },
        owner:{
            type:Sequelize.STRING(255),
            allowNull: false
        },
        storage_capacity:{
            type:Sequelize.NUMERIC,
            allowNull: false
        },


//============== New Field =====================================//
        maintenance_status:{
            type:Sequelize.STRING(255),
            allowNull: true
        },
        cut_off_date_adherence:{
            type:Sequelize.STRING(255),
            allowNull: false
        },
        incharge_office_name:{
            type:Sequelize.STRING(255),
            allowNull: false
        },
        incharge_office_designation:{
            type:Sequelize.INTEGER,
            allowNull: false
        },
        incharge_office_contact:{
            type:Sequelize.STRING(255),
            allowNull: false
        },

//============== New Field =====================================//




        is_active: {
            type: Sequelize.INTEGER,
            defaultValue: 1
        },
        created_at: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        },
        user_id: {
            type: Sequelize.INTEGER,
            allowNull: false,
        },


        updated_at: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        }

     },
    {
        tableName: 'nsr_storage_location',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    })
    return nsrStorageLocationDetailsModel;
}