/**
 * 论文发表管理系统 — 交互逻辑（纯静态演示）
 */
(function () {
  "use strict";

  var modal = document.getElementById("modal-generic");
  var modalTitle = document.getElementById("modal-title");
  var modalBody = document.getElementById("modal-body-inner");
  var modalFooter = document.getElementById("modal-footer-inner");
  var modalDialog = modal ? modal.querySelector(".modal") : null;
  var pendingDeleteAction = null;

  function escapeHtml(s) {
    if (s == null) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openModal(title, bodyHtml, footerHtml, size) {
    if (!modal) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
    if (modalFooter) {
      modalFooter.innerHTML =
        footerHtml ||
        '<button type="button" class="btn" data-close-modal>取消</button><button type="button" class="btn btn-primary" data-close-modal>保存</button>';
    }
    if (modalDialog) {
      modalDialog.classList.remove("modal-xl", "modal-wide");
      if (size === "xl") {
        modalDialog.classList.add("modal-xl");
      } else if (size === "wide") {
        modalDialog.classList.add("modal-wide");
      }
    }
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    if (!modal) return;
    pendingDeleteAction = null;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  function openDeleteConfirm(message, onConfirm) {
    pendingDeleteAction = typeof onConfirm === "function" ? onConfirm : null;
    openModal(
      "确认删除",
      '<p class="modal-confirm-text">' + escapeHtml(message) + "</p>",
      '<button type="button" class="btn" data-close-modal>取消</button><button type="button" class="btn btn-danger" id="btn-delete-ok">确定删除</button>'
    );
  }

  document.addEventListener("click", function (e) {
    if (e.target.matches("[data-close-modal]")) {
      closeModal();
      return;
    }
    if (modal && e.target === modal) {
      closeModal();
    }
    if (e.target.id === "btn-delete-ok") {
      if (pendingDeleteAction) pendingDeleteAction();
      pendingDeleteAction = null;
      closeModal();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });

  document.addEventListener("click", function (e) {
    var delBtn = e.target.closest("[data-confirm-delete]");
    if (!delBtn) return;
    e.preventDefault();
    var msg = delBtn.getAttribute("data-confirm-msg") || "确定要删除该记录吗？";
    openDeleteConfirm(msg, function () {
      /* 演示环境：无后端，仅完成确认流程 */
    });
  });

  var permMatrixHtml =
    '<p class="perm-note">配置各菜单及功能权限（演示数据，保存后需对接后端）。</p>' +
    '<div class="matrix-wrap"><table class="perm-table"><thead><tr><th>菜单 / 功能</th><th>查看</th><th>新增</th><th>编辑</th><th>删除</th><th>导入/导出</th></tr></thead><tbody>' +
    [
      ["院系/单位管理", 1, 1, 1, 0, 1],
      ["用户管理", 1, 0, 1, 0, 0],
      ["角色管理", 1, 1, 1, 1, 0],
      ["审核承诺书", 1, 1, 1, 1, 0],
      ["非涉密声明", 1, 1, 1, 1, 0],
      ["期刊管理", 1, 1, 1, 1, 1],
      ["项目库管理", 1, 1, 1, 1, 1],
      ["学者库管理", 1, 1, 1, 1, 1]
    ]
      .map(function (row) {
        var name = row[0];
        var cells = row
          .slice(1)
          .map(function (c) {
            return "<td><input type=\"checkbox\"" + (c ? " checked" : "") + " /></td>";
          })
          .join("");
        return "<tr><td>" + escapeHtml(name) + "</td>" + cells + "</tr>";
      })
      .join("") +
    "</tbody></table></div>";

  var formTemplates = {
    org:
      '<div class="form-grid">' +
      '<div class="form-field"><label><span class="req">*</span> 院系/单位名称</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label><span class="req">*</span> 院系/单位编号</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>类型</label><select><option value="">请选择</option><option>院系</option><option>科研单位</option></select></div>' +
      '<div class="form-field"><label>负责人</label><input placeholder="请输入" /></div>' +
      '<div class="form-field full"><label>联系方式</label><input placeholder="电话或邮箱" /></div>' +
      "</div>",

    "org-edit":
      '<div class="form-grid">' +
      '<div class="form-field"><label><span class="req">*</span> 院系/单位名称</label><input value="文学院" /></div>' +
      '<div class="form-field"><label><span class="req">*</span> 院系/单位编号</label><input value="YX-001" /></div>' +
      '<div class="form-field"><label>类型</label><select><option>院系</option><option>科研单位</option></select></div>' +
      '<div class="form-field"><label>负责人</label><input value="王某某" /></div>' +
      '<div class="form-field full"><label>联系方式</label><input value="010-0000-1001" /></div>' +
      "</div>",

    role:
      '<div class="form-grid">' +
      '<div class="form-field"><label><span class="req">*</span> 角色名称</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>审核员级别</label><select><option value="">请选择</option><option>非审核员</option><option>普通审核员</option><option>高级审核员</option></select></div>' +
      '<div class="form-field full"><label>角色描述</label><textarea rows="3" placeholder="请输入角色说明"></textarea></div>' +
      "</div>" +
      permMatrixHtml,

    "role-edit":
      '<div class="form-grid">' +
      '<div class="form-field"><label><span class="req">*</span> 角色名称</label><input value="期刊审核员" /></div>' +
      '<div class="form-field"><label>审核员级别</label><select><option>非审核员</option><option selected>普通审核员</option><option>高级审核员</option></select></div>' +
      '<div class="form-field full"><label>角色描述</label><textarea rows="3">期刊与论文审核流程</textarea></div>' +
      "</div>" +
      permMatrixHtml,

    user:
      '<div class="form-grid">' +
      '<div class="form-field"><label><span class="req">*</span> 工号</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label><span class="req">*</span> 姓名</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>单位/院系</label><select><option value="">请选择</option><option>文学院</option><option>科学技术处</option><option>交叉科学研究院</option></select></div>' +
      '<div class="form-field"><label>角色</label><select><option value="">请选择</option><option>院系秘书</option><option>审核员</option><option>系统管理员</option></select></div>' +
      '<div class="form-field full"><label>数据范围（可多选单位/院系）</label><select multiple size="5"><option>文学院</option><option>理学院</option><option>工学院</option><option>全校</option></select></div>' +
      '<div class="form-field"><label>手机号</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>邮箱</label><input type="email" placeholder="请输入" /></div>' +
      "</div>",

    "user-edit":
      '<div class="form-grid">' +
      '<div class="form-field"><label><span class="req">*</span> 工号</label><input value="201198" readonly style="background:#f8fafc" /></div>' +
      '<div class="form-field"><label><span class="req">*</span> 姓名</label><input value="陈某" /></div>' +
      '<div class="form-field"><label>单位/院系</label><select><option selected>文学院</option><option>科学技术处</option></select></div>' +
      '<div class="form-field"><label>角色</label><select><option selected>院系秘书</option><option>审核员</option></select></div>' +
      '<div class="form-field full"><label>数据范围（可多选）</label><select multiple size="4"><option selected>文学院</option><option>理学院</option><option>工学院</option></select></div>' +
      '<div class="form-field"><label>手机号</label><input value="13800001001" /></div>' +
      '<div class="form-field"><label>邮箱</label><input type="email" value="chen@univ.edu.cn" /></div>' +
      "</div>",

    commit:
      '<div class="form-grid full">' +
      '<div class="form-field"><label><span class="req">*</span> 承诺书名称</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label><span class="req">*</span> 承诺书状态</label>' +
      '<select id="commit-form-status"><option value="">请选择</option><option value="启用">启用</option><option value="停用">停用</option></select></div>' +
      '<div class="form-field editor-wrap"><label><span class="req">*</span> 承诺书内容</label>' +
      '<div class="editor-toolbar-mock" aria-hidden="true"><span>B</span><span>I</span><span>U</span><span>列表</span><span>链接</span><span>清除格式</span></div>' +
      '<textarea class="editor-area" placeholder="在此编辑正文（演示：可接入富文本编辑器组件）"></textarea></div>' +
      "</div>",

    "commit-edit-e":
      '<div class="form-grid full">' +
      '<div class="form-field"><label><span class="req">*</span> 承诺书名称</label><input value="论文发表审核承诺书（2025）" /></div>' +
      '<div class="form-field"><label><span class="req">*</span> 承诺书状态</label>' +
      '<select id="commit-form-status"><option value="">请选择</option><option value="启用" selected>启用</option><option value="停用">停用</option></select></div>' +
      '<div class="form-field editor-wrap"><label><span class="req">*</span> 承诺书内容</label>' +
      '<div class="editor-toolbar-mock"><span>B</span><span>I</span><span>U</span><span>列表</span></div>' +
      '<textarea class="editor-area">本人承诺所提交论文材料真实有效……（演示正文）</textarea></div>' +
      "</div>",

    "commit-edit-d":
      '<div class="form-grid full">' +
      '<div class="form-field"><label><span class="req">*</span> 承诺书名称</label><input value="论文发表审核承诺书（2024）" /></div>' +
      '<div class="form-field"><label><span class="req">*</span> 承诺书状态</label>' +
      '<select id="commit-form-status"><option value="">请选择</option><option value="启用">启用</option><option value="停用" selected>停用</option></select></div>' +
      '<div class="form-field editor-wrap"><label><span class="req">*</span> 承诺书内容</label>' +
      '<div class="editor-toolbar-mock"><span>B</span><span>I</span><span>U</span><span>列表</span></div>' +
      '<textarea class="editor-area">本人承诺所提交论文材料真实有效……（演示正文）</textarea></div>' +
      "</div>",

    nonsecret:
      '<div class="form-grid full">' +
      '<div class="form-field"><label><span class="req">*</span> 声明名称</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label><span class="req">*</span> 声明状态</label>' +
      '<select id="nonsecret-form-status"><option value="">请选择</option><option value="启用">启用</option><option value="停用">停用</option></select></div>' +
      '<div class="form-field editor-wrap"><label><span class="req">*</span> 声明内容</label>' +
      '<div class="editor-toolbar-mock"><span>B</span><span>I</span><span>U</span><span>列表</span></div>' +
      '<textarea class="editor-area" placeholder="在此编辑正文（演示：可接入富文本编辑器组件）"></textarea></div>' +
      "</div>",

    "nonsecret-edit-e":
      '<div class="form-grid full">' +
      '<div class="form-field"><label><span class="req">*</span> 声明名称</label><input value="非涉密声明（通用版）" /></div>' +
      '<div class="form-field"><label><span class="req">*</span> 声明状态</label>' +
      '<select id="nonsecret-form-status"><option value="">请选择</option><option value="启用" selected>启用</option><option value="停用">停用</option></select></div>' +
      '<div class="form-field editor-wrap"><label><span class="req">*</span> 声明内容</label>' +
      '<div class="editor-toolbar-mock"><span>B</span><span>I</span></div>' +
      '<textarea class="editor-area">本人声明所提交成果不含国家秘密……</textarea></div>' +
      "</div>",

    journal:
      '<div class="form-grid">' +
      '<div class="form-field full"><label>期刊标题</label><input placeholder="请输入" /></div>' +
      '<div class="form-field full"><label>其它标题</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>PISSN</label><input placeholder="印刷 ISSN" /></div>' +
      '<div class="form-field"><label>EISSN</label><input placeholder="电子 ISSN" /></div>' +
      '<div class="form-field"><label>CN</label><input placeholder="国内刊号" /></div>' +
      '<div class="form-field"><label>出版社</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>隶属范围</label><select><option value="">请选择</option><option>三高期刊</option><option>普通期刊</option><option>预警期刊</option><option>黑名单</option></select></div>' +
      '<div class="form-field"><label>推荐院系（多选）</label><select multiple size="4"><option>文学院</option><option>理学院</option><option>工学院</option></select></div>' +
      '<div class="form-field"><label>数据来源</label><select><option value="">请选择</option><option>JCR</option><option>中科院分区</option><option>校内维护</option></select></div>' +
      '<div class="form-field"><label>出版周期</label><input placeholder="如月刊" /></div>' +
      '<div class="form-field"><label>国家/地区</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>主题</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>主办单位</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>创刊年份</label><input type="number" placeholder="如 1990" /></div>' +
      '<div class="form-field"><label>语种</label><input placeholder="如英语" /></div>' +
      '<div class="form-field"><label>学科</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>DOI</label><input placeholder="可选" /></div>' +
      '<div class="form-field"><label>OA 类型</label><select><option value="">请选择</option><option>完全 OA</option><option>混合 OA</option><option>非 OA</option></select></div>' +
      '<div class="form-field"><label>往年隶属范围</label><input placeholder="可选" /></div>' +
      '<div class="form-field full"><label>收录标签（勾选多选）</label><div class="checkbox-group">' +
      ["SCI", "SSCI", "EI", "CSCD", "北大核心", "CSSCI"]
        .map(function (t) {
          return '<label><input type="checkbox" /> ' + escapeHtml(t) + "</label>";
        })
        .join("") +
      "</div></div>" +
      '<div class="form-field full"><label>APC 费用与币制</label><input type="text" placeholder="示例：52.99 USD（多个时用分号分隔）" /></div>' +
      "</div>",

    "journal-edit":
      '<div class="form-grid">' +
      '<div class="form-field full"><label>期刊标题</label><input value="Journal of Example Studies" /></div>' +
      '<div class="form-field full"><label>其它标题</label><input /></div>' +
      '<div class="form-field"><label>PISSN</label><input value="1234-5678" /></div>' +
      '<div class="form-field"><label>EISSN</label><input value="1234-567X" /></div>' +
      '<div class="form-field"><label>CN</label><input /></div>' +
      '<div class="form-field"><label>出版社</label><input value="Example Press" /></div>' +
      '<div class="form-field"><label>隶属范围</label><select><option selected>三高期刊</option><option>普通期刊</option></select></div>' +
      '<div class="form-field"><label>推荐院系（多选）</label><select multiple size="3"><option selected>文学院</option><option>理学院</option></select></div>' +
      '<div class="form-field"><label>数据来源</label><select><option selected>JCR</option></select></div>' +
      '<div class="form-field"><label>出版周期</label><input value="月刊" /></div>' +
      '<div class="form-field"><label>国家/地区</label><input value="美国" /></div>' +
      '<div class="form-field"><label>主题</label><input /></div>' +
      '<div class="form-field"><label>主办单位</label><input /></div>' +
      '<div class="form-field"><label>创刊年份</label><input type="number" value="1990" /></div>' +
      '<div class="form-field"><label>语种</label><input value="英语" /></div>' +
      '<div class="form-field"><label>学科</label><input /></div>' +
      '<div class="form-field"><label>DOI</label><input /></div>' +
      '<div class="form-field"><label>OA 类型</label><select><option selected>完全 OA</option></select></div>' +
      '<div class="form-field"><label>往年隶属范围</label><input /></div>' +
      '<div class="form-field full"><label>收录标签</label><div class="checkbox-group">' +
      '<label><input type="checkbox" checked /> SCI</label><label><input type="checkbox" /> SSCI</label><label><input type="checkbox" checked /> EI</label>' +
      "</div></div>" +
      '<div class="form-field full"><label>APC 费用与币制</label><input type="text" value="2000 USD" placeholder="示例：52.99 USD（多个时用分号分隔）" /></div>' +
      "</div>",

    project:
      '<div class="form-grid">' +
      '<div class="form-field"><label>项目编号</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>项目名称</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>项目负责人</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>项目经费</label><input placeholder="请输入" /></div>' +
      '<div class="form-field"><label>数据来源</label><select><option value="">请选择（可选）</option><option>国自科</option><option>省部级</option><option>校内</option><option>其他</option></select></div>' +
      '<div class="form-field full"><label>成员</label>' +
      '<textarea class="textarea-plain" placeholder="请输入项目成员信息"></textarea></div>' +
      "</div>",

    "project-edit":
      '<div class="form-grid">' +
      '<div class="form-field"><label>项目编号</label><input value="NSFC-52270100" /></div>' +
      '<div class="form-field"><label>项目名称</label><input value="示例基础研究项目" /></div>' +
      '<div class="form-field"><label>项目负责人</label><input value="赵某" /></div>' +
      '<div class="form-field"><label>项目经费</label><input value="48 万元" /></div>' +
      '<div class="form-field"><label>数据来源</label><select><option value="">请选择（可选）</option><option selected>国自科</option><option>省部级</option></select></div>' +
      '<div class="form-field full"><label>成员</label>' +
      '<textarea class="textarea-plain">钱某（副教授）、孙某（博士生）……</textarea></div>' +
      "</div>",

    "scholar-edit":
      '<div class="form-grid">' +
      '<div class="form-field"><label>中文姓名</label><input value="周某" /></div>' +
      '<div class="form-field"><label>英文姓名</label><input value="Zhou Mou" /></div>' +
      '<div class="form-field"><label>单位（可选）</label><input value="文学院" /></div>' +
      '<div class="form-field"><label>BRID</label><input value="BRID-2025-0001" /></div>' +
      '<div class="form-field"><label>学工号</label><input value="201198" /></div>' +
      '<div class="form-field"><label>ORCID</label><input value="0000-0002-0000-0001" /></div>' +
      '<div class="form-field"><label>邮箱</label><input type="email" value="zhou@univ.edu.cn" /></div>' +
      "</div>"
  };

  var formTitles = {
    org: "新增院系/单位",
    "org-edit": "编辑院系/单位",
    role: "新增角色",
    "role-edit": "编辑角色",
    user: "新增用户",
    "user-edit": "编辑用户",
    commit: "新增承诺书",
    "commit-edit-e": "编辑承诺书",
    "commit-edit-d": "编辑承诺书",
    nonsecret: "新增声明",
    "nonsecret-edit-e": "编辑声明",
    journal: "新增期刊",
    "journal-edit": "编辑期刊",
    project: "新增项目",
    "project-edit": "编辑项目",
    "scholar-edit": "编辑学者"
  };

  var __commitFormMeta = { mode: "add", editingEnabledRow: false };
  var __nonsecretFormMeta = { mode: "add", editingEnabledRow: false };

  var footerCommit =
    '<button type="button" class="btn" data-close-modal>取消</button><button type="button" class="btn btn-primary" id="btn-save-commit">保存</button>';
  var footerNonsecret =
    '<button type="button" class="btn" data-close-modal>取消</button><button type="button" class="btn btn-primary" id="btn-save-nonsecret">保存</button>';

  function tableStatusColumnHasEnabled(tableId) {
    var table = document.getElementById(tableId);
    if (!table) return false;
    var rows = table.querySelectorAll("tbody tr");
    for (var i = 0; i < rows.length; i++) {
      var cell = rows[i].cells[2];
      if (!cell) continue;
      var text = cell.textContent || "";
      if (text.indexOf("启用") !== -1 && text.indexOf("停用") === -1) return true;
    }
    return false;
  }

  document.addEventListener("click", function (e) {
    if (e.target.id === "btn-save-commit") {
      e.preventDefault();
      var sel = document.getElementById("commit-form-status");
      if (!sel || !sel.value) {
        alert("请选择承诺书状态");
        return;
      }
      if (sel.value === "启用" && !__commitFormMeta.editingEnabledRow && tableStatusColumnHasEnabled("table-commit")) {
        if (
          !window.confirm(
            "启用当前版本审核承诺书，则默认其它版本均为停用状态，请确认！"
          )
        ) {
          return;
        }
      }
      closeModal();
      return;
    }
    if (e.target.id === "btn-save-nonsecret") {
      e.preventDefault();
      var selNs = document.getElementById("nonsecret-form-status");
      if (!selNs || !selNs.value) {
        alert("请选择声明状态");
        return;
      }
      if (selNs.value === "启用" && !__nonsecretFormMeta.editingEnabledRow && tableStatusColumnHasEnabled("table-nonsecret")) {
        if (
          !window.confirm(
            "启用当前版本非涉密声明，则默认其它版本均为停用状态，请确认！"
          )
        ) {
          return;
        }
      }
      closeModal();
      return;
    }

    var btn = e.target.closest("[data-open-form]");
    if (!btn) return;
    e.preventDefault();
    var key = btn.getAttribute("data-open-form");
    var html = formTemplates[key];
    if (!html) return;
    var title = formTitles[key] || "表单";
    var size = /^(role|journal|commit|nonsecret|project|scholar)/.test(key) ? "xl" : null;

    if (key === "commit" || key === "commit-edit-e" || key === "commit-edit-d") {
      __commitFormMeta = {
        mode: key === "commit" ? "add" : "edit",
        editingEnabledRow: btn.getAttribute("data-commit-enabled") === "1"
      };
      if (key === "commit") {
        __commitFormMeta.editingEnabledRow = false;
      }
      openModal(title, html, footerCommit, size);
      return;
    }

    if (key === "nonsecret" || key === "nonsecret-edit-e") {
      __nonsecretFormMeta = {
        mode: key === "nonsecret" ? "add" : "edit",
        editingEnabledRow: btn.getAttribute("data-nsecret-enabled") === "1"
      };
      if (key === "nonsecret") {
        __nonsecretFormMeta.editingEnabledRow = false;
      }
      openModal(title, html, footerNonsecret, size);
      return;
    }

    openModal(
      title,
      html,
      '<button type="button" class="btn" data-close-modal>取消</button><button type="button" class="btn btn-primary" data-close-modal>保存</button>',
      size
    );
  });

  var panels = document.querySelectorAll("[data-panel]");
  var navItems = document.querySelectorAll(".nav-item[data-view]");

  function showPanel(viewId) {
    panels.forEach(function (p) {
      p.classList.toggle("is-visible", p.getAttribute("data-panel") === viewId);
    });
    navItems.forEach(function (n) {
      n.classList.toggle("is-active", n.getAttribute("data-view") === viewId);
    });
    var titleEl = document.getElementById("page-title");
    var active = document.querySelector('.nav-item[data-view="' + viewId + '"]');
    if (active && titleEl) titleEl.textContent = active.getAttribute("data-title") || "";
  }

  navItems.forEach(function (item) {
    item.addEventListener("click", function (e) {
      e.preventDefault();
      showPanel(item.getAttribute("data-view"));
    });
  });

  /* 院系/单位：按名称、负责人筛选演示 */
  function applyOrgFilter() {
    var nameQ = (document.getElementById("filter-org-name") || {}).value;
    var leadQ = (document.getElementById("filter-org-leader") || {}).value;
    nameQ = (nameQ || "").trim().toLowerCase();
    leadQ = (leadQ || "").trim().toLowerCase();
    document.querySelectorAll("#table-org tbody tr[data-row]").forEach(function (row) {
      var cells = row.querySelectorAll("td");
      var name = (cells[1] && cells[1].textContent) || "";
      var lead = (cells[4] && cells[4].textContent) || "";
      var okName = !nameQ || name.toLowerCase().indexOf(nameQ) !== -1;
      var okLead = !leadQ || lead.toLowerCase().indexOf(leadQ) !== -1;
      row.style.display = okName && okLead ? "" : "none";
    });
  }

  var btnOrgQuery = document.getElementById("btn-org-query");
  var btnOrgReset = document.getElementById("btn-org-reset");
  if (btnOrgQuery) btnOrgQuery.addEventListener("click", applyOrgFilter);
  if (btnOrgReset) {
    btnOrgReset.addEventListener("click", function () {
      var n = document.getElementById("filter-org-name");
      var l = document.getElementById("filter-org-leader");
      if (n) n.value = "";
      if (l) l.value = "";
      applyOrgFilter();
    });
  }

  showPanel("org");
})();
