module.exports=(sql, Sequelize) => {
     const nsrTransportAndPackingChargeModel = sql.define('nsr_transport_and_packing_charges', {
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
        transportation_charges:{
            type:Sequelize.NUMERIC,
            allowNull: false
        },
        packing_charges:{
            type:Sequelize.NUMERIC,
            allowNull: false
        },
        is_active: {
            type: Sequelize.INTEGER,
            defaultValue: 1
        },
        user_id: {
            type: Sequelize.INTEGER,
            allowNull: false,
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
        tableName: 'nsr_transport_and_packing_charges',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    })
    return nsrTransportAndPackingChargeModel;
}