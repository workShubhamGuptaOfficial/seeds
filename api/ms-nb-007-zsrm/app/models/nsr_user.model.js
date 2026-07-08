
module.exports=(sql,Sequelize)=>{
    const nsrUserModel=sql.define('nsr_user',{

        id:{
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        sscnm:{
            type:Sequelize.STRING
        },
        shortnm:{
            type:Sequelize.STRING
        },
        type:{
            type:Sequelize.STRING

        },
        address:{
            type:Sequelize.TEXT

        },
        statecd:{
            type:Sequelize.INTEGER

        },
        districtcd:{
            type:Sequelize.INTEGER

        },
        contact_person:{
            type:Sequelize.STRING
        },
        designation:{
            type:Sequelize.STRING
        },
        phone:{
           type:Sequelize.STRING
        },
        fax:{
            type:Sequelize.STRING
        },
        email:{
            type:Sequelize.STRING
        },
        website:{
            type:Sequelize.STRING
        },
        gram:{
            type:Sequelize.STRING
        },
        mobile:{
            type:Sequelize.INTEGER

        },
        addedby:{
            type:Sequelize.STRING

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
        tableName: 'nsr_user',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    })
    return nsrUserModel;
};