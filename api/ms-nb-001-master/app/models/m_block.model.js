module.exports = (sql, Sequelize) => {

    const block = sql.define('m_blocks', {
        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        district_code: {
            type: Sequelize.INTEGER,
        },
        block_code: {
            type: Sequelize.INTEGER,
        },
        block_name: {
            type: Sequelize.STRING,
        },
        is_active: {
            type: Sequelize.INTEGER,
            defaultValue:1
        },
        created_at: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        },
        updated_at: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        }
    }, {
        tableName: 'm_blocks',
        timestamps: false,
        
    });

    return block;
}