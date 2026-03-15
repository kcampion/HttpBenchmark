app.config(function ($stateProvider) {
    $stateProvider
    .state('app.dashboard', {
        url: '/dashboard',
        templateUrl: 'angular_app/app/dashboard/dashboard.html',
        controller: 'DashboardCtrl',
        controllerAs: 'vm',
        authenticate: true
    });
});
