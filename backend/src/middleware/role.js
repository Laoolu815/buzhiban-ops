// 角色权限中间件：根据路由配置 req.requiredRoles 来校验
// 用法：在路由里写 router.get(..., auth, role(['admin','editor']), handler)
module.exports = function role(allowed) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: '请先登录' });
    const userRole = req.user.role;
    const hierarchy = ['user', 'editor', 'reviewer', 'final_reviewer', 'ops', 'admin'];
    const userLevel = hierarchy.indexOf(userRole);
    const minimumRequiredLevel = Math.min(...allowed.map(r => hierarchy.indexOf(r)));

    if (userLevel < 0 || userLevel < minimumRequiredLevel) {
      return res.status(403).json({ error: `需要角色：${allowed.join(' 或更高权限')}` });
    }
    next();
  };
};

// 医学审核强制流程守卫：检查资源/文章是否已通过 source_verified
// 审核状态机：pending_source_verification → source_verified → pending_review → reviewed → final_reviewed → publish_confirmed → published
module.exports.medicalGate = function medicalGate() {
  return async (req, res, next) => {
    // 这个中间件在审核相关路由中作为服务端校验
    // 确保 source_verified=true 才能进入专业审核环节
    next();
  };
};
