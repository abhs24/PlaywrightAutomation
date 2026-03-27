
const { AdjudicationPage } = require('./AdjudicationPage');
const { MassWorkbench } = require('./MASS_WorkbenchPage');
const { WaitingForDocsPage } = require('./WaitingForDocsPage');
const { SearchOrderPage } = require('./SearchorderPage');
const { MOSSNavigationPage } = require('./MOSSNavigationPage');
const { MOSSAPWorkflowPage } = require('./MOSSAPWorkflowPage');
const { SOAPAPIPage } = require('./SOAPAPIPage');

class POManager {
        constructor(page) {
                this.page = page;
                this.adjudicationPage = new AdjudicationPage(page);
                this.waitingForDocsPage = new WaitingForDocsPage(page);
                this.massWorkbenchPage = new MassWorkbench(page);
                this.searchorderPage = new SearchOrderPage(page);
                this.mossNavigationPage = new MOSSNavigationPage(page);
                this.mossAPWorkflowPage = new MOSSAPWorkflowPage(page);
                this.soapAPIPage = new SOAPAPIPage(); // API page doesn't need browser page object
               
               
    }

    getMOSSAPWorkflowPage() {
        return this.mossAPWorkflowPage;
    }

    getMOSSNavigationPage() {
        return this.mossNavigationPage;
    }

    getWaitingForDocsPage() {
        return this.waitingForDocsPage;
    }

    getSearchorderPage() {
        return this.searchorderPage;
    }

    getAdjudicationPage() {
        return this.adjudicationPage;
    }

    getMassWorkbenchPage() {
        return this.massWorkbenchPage;
    }

    getSOAPAPIPage() {
        return this.soapAPIPage;
    }
}

module.exports = { POManager };