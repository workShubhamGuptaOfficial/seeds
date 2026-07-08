module.exports = (sequelize, DataTypes) => {
    const SeedRollingPlan = sequelize.define(
        "t_seedrollingplann",
        {
            slno: {
                type: DataTypes.INTEGER,
                allowNull: false,
                primaryKey: true,
            },
            statecd: {
                type: DataTypes.CHAR(2),
                allowNull: false,
            },
            finyr: {
                type: DataTypes.CHAR(9),
                allowNull: false,
            },
            season: {
                type: DataTypes.CHAR(1),
                allowNull: false,
            },
            groupcd: {
                type: DataTypes.CHAR(3),
                allowNull: false,
            },
            cropcd: {
                type: DataTypes.CHAR(5),
                allowNull: false,
            },
            varietycd: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            notificationstatus: {
                type: DataTypes.STRING(10),
                allowNull: false,
            },
            releasedby: {
                type: DataTypes.STRING(15),
                allowNull: false,
            },
            yearofnotification: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            variety_hybrid: {
                type: DataTypes.CHAR(1),
                allowNull: false,
            },
            duration: {
                type: DataTypes.CHAR(1),
                allowNull: false,
            },
            proposerareaundervariety: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: false,
            },
            seedrate: {
                type: DataTypes.DECIMAL(7, 4),
                allowNull: false,
            },
            srrtargetbygpi: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            srrtargetbystate: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: false,
            },
            certified_quality: {
                type: DataTypes.CHAR(1),
                allowNull: false,
            },
            seedrequired: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: false,
            },
            doa: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: false,
            },
            ssfs: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: false,
            },
            ssc: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: false,
            },
            saus: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: false,
            },
            nsc: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: false,
            },
            othergovtpsus: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: false,
            },
            coop: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: true,
            },
            pvt: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: true,
            },
            seedhub: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: true,
            },
            otheragency: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: true,
            },
            total: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: true,
            },
            surplusdeficit: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: true,
            },
            quality: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: true,
            },
            certified: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: true,
            },
            smrkeptcstofs: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: true,
            },
            smrkeptfstocs: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: true,
            },
            fsrequiredtomeettargetsofcs: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: true,
            },
            bsrequiredbsrequiredtomeettargetsoffs: {
                type: DataTypes.DECIMAL(9, 2),
                allowNull: true,
            },
            addedby: {
                type: DataTypes.CHAR(2),
                allowNull: false,
            },
            modifiedby: {
                type: DataTypes.CHAR(2),
                allowNull: false,
            },
            addeddate: {
                type: DataTypes.DATE,
                allowNull: false,
            },
            modifieddate: {
                type: DataTypes.DATE,
                allowNull: false,
            },
            isdeleted: {
                type: DataTypes.INTEGER,
                allowNull: true,
                defaultValue: 0,
            },
        },
        {
            tableName: "t_seedrollingplann",
            schema: "public",
            timestamps: false,
            freezeTableName: true,
        }
    );

    return SeedRollingPlan;
};
