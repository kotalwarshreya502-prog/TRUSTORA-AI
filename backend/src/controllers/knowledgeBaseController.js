import { KnowledgeBase } from '../models/KnowledgeBase.js';
import { isDbConnected } from '../config/db.js';
import { store } from '../services/dataStore.js';
import { propagateFactChangeRipple } from '../services/factRippleEngine.js';
import { logAuditEvent } from '../services/auditLogger.js';

export const getKnowledgeBase = async (req, res) => {
  try {
    const { category, search, status } = req.query;

    if (!isDbConnected()) {
      let list = [...store.data.knowledgeBases];
      if (category) list = list.filter(k => k.category === category);
      if (status) list = list.filter(k => k.status === status);
      if (search) {
        const s = search.toLowerCase();
        list = list.filter(k =>
          k.title.toLowerCase().includes(s) ||
          k.content.toLowerCase().includes(s) ||
          k.claimPassportId.toLowerCase().includes(s)
        );
      }
      return res.json({ success: true, count: list.length, items: list });
    }

    const query = {};
    if (category) query.category = category;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { content: new RegExp(search, 'i') },
        { claimPassportId: new RegExp(search, 'i') },
        { sourceDocName: new RegExp(search, 'i') }
      ];
    }

    const items = await KnowledgeBase.find(query).sort({ updatedAt: -1 });
    return res.json({ success: true, count: items.length, items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getKnowledgeBaseById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isDbConnected()) {
      const item = store.data.knowledgeBases.find(k => k._id === id);
      if (!item) return res.status(404).json({ success: false, message: 'Record not found' });
      return res.json({ success: true, item });
    }

    const item = await KnowledgeBase.findById(id);
    if (!item) return res.status(404).json({ success: false, message: 'Knowledge Base record not found' });
    return res.json({ success: true, item });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createKnowledgeBaseItem = async (req, res) => {
  try {
    const {
      title,
      category,
      content,
      normalizedValue,
      tags,
      owner,
      sourceDocName,
      sourceReference,
      expiryDate,
    } = req.body;

    const randomId = Math.floor(1000 + Math.random() * 9000);
    const prefix = category ? category.slice(0, 3).toUpperCase() : 'KB';
    const claimPassportId = `CP-${prefix}-${randomId}`;

    if (!isDbConnected()) {
      const newItem = {
        _id: 'kb_' + Date.now(),
        title,
        claimPassportId,
        category: category || 'fact',
        content,
        normalizedValue: normalizedValue || content,
        tags: tags || [],
        owner: owner || req.user.name,
        sourceDocName: sourceDocName || 'Brand_Bible_v4.pdf',
        sourceReference: sourceReference || 'Section 1.1',
        expiryDate: expiryDate || null,
        status: 'Approved',
        version: 1,
        history: [{
          version: 1,
          changedBy: req.user.name,
          changedAt: new Date(),
          previousContent: '',
          changeNote: 'Initial approved version recorded.',
        }],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      store.data.knowledgeBases.unshift(newItem);
      store.save();
      return res.status(201).json({ success: true, item: newItem });
    }

    const item = await KnowledgeBase.create({
      title,
      claimPassportId,
      category: category || 'fact',
      content,
      normalizedValue: normalizedValue || content,
      tags: tags || [],
      owner: owner || req.user.name,
      sourceDocName: sourceDocName || 'Brand_Bible_v4.pdf',
      sourceReference: sourceReference || 'Section 1.1',
      expiryDate: expiryDate || null,
      status: 'Approved',
      version: 1,
      history: [{
        version: 1,
        changedBy: req.user.name,
        changedAt: new Date(),
        previousContent: '',
        changeNote: 'Initial approved version recorded.',
      }]
    });

    return res.status(201).json({ success: true, item });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateKnowledgeBaseItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const item = store.data.knowledgeBases.find(k => k._id === id);
      if (!item) return res.status(404).json({ success: false, message: 'Record not found' });

      item.version += 1;
      if (req.body.title) item.title = req.body.title;
      if (req.body.content) item.content = req.body.content;
      if (req.body.normalizedValue) item.normalizedValue = req.body.normalizedValue;
      if (req.body.category) item.category = req.body.category;
      item.updatedAt = new Date();

      // Trigger Fact Change Ripple on in-memory campaigns
      const affectedCampaigns = store.data.campaigns.filter(c => c.status !== 'Draft');
      affectedCampaigns.forEach(c => {
        c.status = 'Changes_Requested';
        c.prePublishGatePassed = false;
        c.complianceScore = Math.max(30, c.complianceScore - 25);
      });
      store.save();

      return res.json({
        success: true,
        item,
        factRipple: {
          affectedCampaignsCount: affectedCampaigns.length,
          affectedAssetsCount: affectedCampaigns.length * 2,
          affectedCampaigns: affectedCampaigns.map(c => c.name),
        },
        message: `Knowledge Base updated to v${item.version}. Fact Change Ripple propagated to ${affectedCampaigns.length} campaigns.`
      });
    }

    const item = await KnowledgeBase.findById(id);
    if (!item) return res.status(404).json({ success: false, message: 'Knowledge Base record not found' });

    const previousSnapshot = {
      title: item.title,
      content: item.content,
      normalizedValue: item.normalizedValue,
      version: item.version,
    };

    const newVersion = item.version + 1;
    item.history.push({
      version: item.version,
      changedBy: req.user.name,
      changedAt: new Date(),
      previousContent: item.content,
      changeNote: req.body.changeNote || `Updated by ${req.user.name} to v${newVersion}`,
    });

    item.version = newVersion;
    if (req.body.title) item.title = req.body.title;
    if (req.body.content) item.content = req.body.content;
    if (req.body.normalizedValue) item.normalizedValue = req.body.normalizedValue;
    if (req.body.category) item.category = req.body.category;
    await item.save();

    const rippleResults = await propagateFactChangeRipple(item, previousSnapshot, req.user);

    return res.json({
      success: true,
      item,
      factRipple: rippleResults,
      message: `Knowledge Base updated to v${item.version}. Fact Change Ripple propagated to ${rippleResults.affectedCampaignsCount} campaigns.`,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteKnowledgeBaseItem = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isDbConnected()) {
      store.data.knowledgeBases = store.data.knowledgeBases.filter(k => k._id !== id);
      store.save();
      return res.json({ success: true, message: 'Record removed' });
    }

    await KnowledgeBase.findByIdAndDelete(id);
    return res.json({ success: true, message: 'Claim Passport removed' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
