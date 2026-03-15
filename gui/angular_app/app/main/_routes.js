app.config(function ($stateProvider) {
    $stateProvider
      .state('app', {
        url: '',
        abstract: true,
        templateUrl: 'angular_app/app/main/main.html',
        controller: 'MainCtrl',
        controllerAs: 'vm',
      });
      /*.state('app.index', {
        url: '/',
        templateUrl: 'app/main/index.html',
        //controller: 'MainCtrl'
      });*/
  });
