module.exports = (sql, Sequelize) => {

    const Seed_DBT = sql.define('seed_dbt_beneficiary', {
        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        user_id:{
               type: Sequelize.INTEGER
        },
        name: {
            type: Sequelize.STRING
        },     
        village_code: {
            type: Sequelize.INTEGER
        },
        block_code: {
            type: Sequelize.INTEGER
        },
        father_name: {
            type: Sequelize.STRING
        },
        gender: {
            type: Sequelize.CHAR(1),
            validate: {
                isIn: [['M', 'F']],
                 notEmpty: true
            }
        },
        cast_category_id: {
            type: Sequelize.INTEGER,
        },
        contact_person_mobile: {
            type: Sequelize.STRING
        },
        is_active: {
            type: Sequelize.BOOLEAN,
            defaultValue: true
        },
       createdAt: { type: Sequelize.DATE, field: 'created_at', default: Date.now() },
      updatedAt: { type: Sequelize.DATE, field: 'updated_at', default: Date.now() },
    //   deletedAt: { type: Sequelize.DATE, field: 'deleted_at', default: null}
    },
    
      {
        freezeTableName: true
        // timezone: '+5:30'
      })

    // Seed_DBT.sync({alter:true})
    return Seed_DBT;
}
