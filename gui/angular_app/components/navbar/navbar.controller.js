'use strict';

app.controller('NavbarCtrl', function ($rootScope, $scope, $state, $stateParams, $timeout, ipc) {

    $('nav .dropdown').dropdown();

    $scope.isActiveProject = function (project) {
        return project._id === $rootScope.project_id;
    };

    $scope.isActiveVersion = function (version) {
        return version.name === $rootScope.version_name;
    };

    $scope.doToggleDisplayMoreDetails = function () {
        if ($rootScope.more_details === undefined || $rootScope.more_details === false) {
            $rootScope.more_details = true;
        } else {
            $rootScope.more_details = false;
        }
    };

    $scope.doGenerateReportUsing = function () {
        /*$.ajax({
            url: url_api + '/' + $rootScope.version_name + '/discover/controllers',
            type: 'GET',
            error: function() {
                callback();
            },
            success: function(res) {
                callback(res);
            }
        });*/

        var tabApiRouter = [];
        var tabApiServer = [];

        /*$.each($rootScope.api_structure.groups, function(key_groups, group) {
            $.each(group.calls, function(key_calls, calls) {
                tabApiRouter.push(calls.class.replace('\\MyApi\\Controllers\\', ''));
            });
        });

        var url_api = $rootScope.remote_api;
        apiClient.get(url_api + '/' + $rootScope.version_name + '/discover/controllers', {}, function(response){
            $.each(response, function(key_calls, calls) {
                tabApiServer.push(calls.method.replace('\\MyApi\\Controllers\\', ''));
            });

            //console.log(tabApiRouter);
            //console.log(tabApiServer);

            $rootScope.report_diff_not_on_server = [];
            var report_diff_not_on_server = arrDiff(tabApiRouter, tabApiServer);
            $rootScope.report_diff_not_used = arrDiff(tabApiServer, tabApiRouter);
            //console.log(arr_diff(tabApiServer, tabApiRouter));

            // Add error into data to display the bad line under the interface
            $.each($rootScope.api_structure.groups, function(key_groups, group) {
                $.each(group.calls, function(key_calls, calls) {
                    //console.log(calls);
                    $.each(report_diff_not_on_server, function(key_calls_diff, calls_diff) {
                        //console.log(calls_diff);
                        if(calls.class.replace('\\MyApi\\Controllers\\', '') === calls_diff.replace('\\MyApi\\Controllers\\', '')) {
                            $rootScope.api_structure.groups[key_groups].calls[key_calls].error = true;
                            $rootScope.report_diff_not_on_server.push({_id:calls._id, method:calls.class.replace('\\MyApi\\Controllers\\', '')})
                        }
                    });
                });
            });

        }, function(response) {
            console.error(response);
        });*/
    };

    $scope.doDeploy = function () {
        apiClient.get('/api/deploys/:project_id/:version', {
            project_id: $rootScope.project_id,
            version: $rootScope.version_name
        }, function (data) {
            apiClient.postExternal('/' + $rootScope.version_name + '/deploy', {}, {
                data: JSON.stringify(data)
            }, function (data) {
                if (data === true) {
                    $scope.deployed = true;
                    $timeout(function () {
                        $scope.deployed = false;
                    }, 3000);

                } else {
                    $scope.deployed = false;
                }
            });
        });
    };

    $scope.version_import = 'v2';
    $scope.doImport_DISABLED = function () {
        apiClient.getExternal('/import', {}, function (data) {
            var json = JSON.parse(data)
            var groups = {};
            var version_id = '';

            $.each(json, function (version_z, value_az) {

                if (version_z === 'v1') {
                    version_id = '5667073233268f3f760bd66f';
                } else if (version_z === 'v2') {
                    version_id = '5667073933268f3f760bd671';
                }

                if (version_z === $scope.version_import) {

                    $.each(value_az.groups, function (key_b, value_b) {

                        var paramsPost = {
                            version_id: version_id,
                            name: value_b.name,
                            active: true
                        };

                        apiClient.post('/api/groups', {}, paramsPost, function (response) {
                            if (response._id !== undefined) {
                                groups[key_b] = response._id;
                            }
                        }, function (response) {
                            console.error(response);
                        });
                    });
                }
            });

            setTimeout(function () {
                $.each(json, function (version, value_a) {

                    if (version === 'v1') {
                        version_id = '5667073233268f3f760bd66f';
                    } else if (version === 'v2') {
                        version_id = '5667073933268f3f760bd671';
                    }

                    if (version === $scope.version_import) {

                        $.each(value_a.calls, function (key_c, value_c) {

                            var method = '';
                            if (value_c.method === 'GET') {
                                method = 1;
                            } else if (value_c.method === 'POST') {
                                method = 2;
                            } else if (value_c.method === 'PUT') {
                                method = 3;
                            } else if (value_c.method === 'PATCH') {
                                method = 4;
                            } else if (value_c.method === 'DELETE') {
                                method = 5;
                            }

                            var params = '';
                            if (value_c.params.length > 0) {
                                params = value_c.params.join(',')
                            }

                            var group = '';
                            if (groups[value_c.group] === undefined) {
                                if (version === 'v1') {
                                    group = '5667073233268f3f760bd670';
                                } else if (version === 'v2') {
                                    group = '5667073933268f3f760bd672';
                                }
                            } else {
                                group = groups[value_c.group];
                            }

                            var paramsPostCall = {
                                version_id: version_id,
                                authorized: value_c.authorized,
                                method: method,
                                description: value_c.description,
                                url: value_c.url,
                                class: value_c.class,
                                parameters: params,
                                group: group,
                                active: true
                            };

                            apiClient.post('/api/calls', {}, paramsPostCall, function (response) {
                                if (response._id !== undefined) {}
                            }, function (response) {
                                console.error(response);
                            });
                        });
                    }
                });
            }, 5000);
        });
    };

    $scope.showFeedbackModal = function () {
        $('.ui.modal').modal({
            onApprove: function () {
                $scope.doSubmit($scope.formFeedback);
                return false; //block the modal here
            }
        }).modal('show');
    };

    $scope.doSubmit = function (form) {
        if (form.$valid) {
            $('.ui.modal').modal('hide');
            $('#feedback_message_send').removeClass('hide');

            setTimeout(function () {
                $scope.doCloseMessage();
            }, 5000);

            ipc.send({
                action: 'send_email',
                message: $scope.email + ' (v' + $rootScope.pkg.version + ') => ' + $scope.message
            });

            $scope.email = '';
            $scope.message = '';
        } else {
            console.log('problem with doSubmit');
        }
    };

    $scope.doCloseMessage = function () {
        $('#feedback_message_send').addClass('hide');
    };
});