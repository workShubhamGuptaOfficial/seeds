module.exports = (sql, Sequelize) => {

  const zsrmSeedEnforDtls = sql.define(
    'zsrm_seed_enfor_dtls',
    {
      id: {
        type: Sequelize.BIGINT,
        primaryKey: true,
        autoIncrement: true
      },

      financial_year: {
        type: Sequelize.INTEGER,
        allowNull: false
      },

      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },

      /* Section 1: Seed Inspectors */
      inspectors_seeds_act_1966: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      inspectors_seeds_control_order_1983: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      inspectors_total: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },

      /* Section 2: Licenses */
      new_licenses_issued: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      licenses_cancelled: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      licenses_suspended: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      total_licenses_at_year_end: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      total_licenses: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },

      /* Section 3: Samples */
      samples_drawn: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      samples_sub_standard: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },

      /* Section 4 */
      dealers_sub_standard_seed: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      warning_issued: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      stop_sale_orders: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },

      /* Section 5 */
      cases_filed_in_court: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },

      /* Section 6: Convictions */
      fine: {
        type: Sequelize.DECIMAL,
        defaultValue: 0.0
      },
      imprisonment: {
        type: Sequelize.DECIMAL,
        defaultValue: 0.0
      },
      conviction_total: {
        type: Sequelize.DECIMAL,
        defaultValue: 0.0
      },

      /* Section 7 */
      cases_sub_judice: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      cases_forfeiture: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      }
    },
    {
      tableName: 'zsrm_seed_enfor_dtls',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  );
  
  return zsrmSeedEnforDtls;
}
