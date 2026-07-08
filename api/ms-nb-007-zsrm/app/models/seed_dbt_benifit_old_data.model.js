module.exports = (sql, Sequelize) => {

    const Seed_DBT = sql.define('seed_dbt_benefit_old_data', {
        benefitid: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        seedbeneficiaryid: {
            type: Sequelize.BIGINT
        },
        season: {
            type: Sequelize.CHAR(1)
        },
        cropcd: {
            type: Sequelize.CHAR(5)
        },
        groupcd: {
            type: Sequelize.CHAR(3)
        },
        type_of_seed_distributed: {
            type: Sequelize.STRING(20)
        },
        quantityofseed_distributed: {
            type: Sequelize.NUMERIC(18, 2),
        },
        unit_qnty_of_seed_distributed: {
            type: Sequelize.CHAR(2)
        },
        unit_qnty_of_seed_produced: {
            type: Sequelize.CHAR(4)
        },
        seed_produced_type: {
            type: Sequelize.STRING(1)
        },
        seedamount: {
            type: Sequelize.NUMERIC(18, 2),
        },
        seedsubsidyamount: {
            type: Sequelize.NUMERIC(18, 2),
        },
        statetopup: {
            type: Sequelize.NUMERIC(18, 2),
        },
        kind_or_cash: {
            type: Sequelize.CHAR(1)
        },
        electronic_or_other: {
            type: Sequelize.CHAR(1)
        },
        fundtransfer: {
            type: Sequelize.STRING(20)
        },
        remark: {
            type: Sequelize.TEXT
        },
        added_by: {
            type: Sequelize.STRING(50)
        },
        added_date: {
            type: Sequelize.DATE
        },
        modify_by: {
            type: Sequelize.STRING(50)
        },
        modify_date: {
            type: Sequelize.DATE
        },
        finyear: {
            type: Sequelize.STRING(7)
        },
        seedbankid: {
            type: Sequelize.INTEGER,
        },
        seed_benefit_programe: {
            type: Sequelize.STRING(3)
        },
        finmonth: {
            type: Sequelize.STRING(20)
        },
        totalseedsubsidyamount: {
            type: Sequelize.NUMERIC(18),
        },
        totalseedamount: {
            type: Sequelize.NUMERIC(18),
        },
        user_level: {
            type: Sequelize.CHAR(1)
        },
        varietycd: {
            type: Sequelize.STRING(15)
        }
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
        //    createdAt: { type: Sequelize.DATE, field: 'created_at', default: Date.now() },
        //   updatedAt: { type: Sequelize.DATE, field: 'updated_at', default: Date.now() },
        //   deletedAt: { type: Sequelize.DATE, field: 'deleted_at', default: null}
    },

        //   {
        //     freezeTableName: true
        //     // timezone: '+5:30'
        //   }
    )

    // Seed_DBT.sync({ alter: true })
    return Seed_DBT;
}
