const Sequelize = require('sequelize');
const Op = Sequelize.Op;

const applyUserTypeFilter = (userType, req) => {

    let whereCondition = {};

    switch (userType) {

        case 'IN':
            whereCondition.user_id = req.body.loginedUserid.id;
            break;

        case 'PULSESSEDADMIN':
            whereCondition.group_code = 'A03';
            break;

        case 'OILSEEDADMIN':
            whereCondition.group_code = 'A04';
            break;

        case 'SD':
            whereCondition.group_code = {
                [Op.notIn]: ['A03', 'A04']
            };
            break;

        default:
            break;
    }

    return whereCondition;
};

module.exports = applyUserTypeFilter;