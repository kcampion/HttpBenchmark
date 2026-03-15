import gulp from 'gulp';
import exec from 'gulp-exec';
import runSequence from 'run-sequence';
import requireDir from 'require-dir';

// For Sass
import _ from 'lodash';
import gulpLoadPlugins from 'gulp-load-plugins';
import lazypipe from 'lazypipe';
var plugins = gulpLoadPlugins();
var sass = require('gulp-ruby-sass');
import del from 'del';
import path from 'path';
import fs from 'fs';
import {
    stream as wiredep
} from 'wiredep';
let cleanCSS = require('gulp-clean-css');

/*const sourcemaps = require('gulp-sourcemaps');
const babel = require('gulp-babel');
const concat = require('gulp-concat');*/

//var electron = require('electron-connect').server.create();
const electronConnect = require('electron-connect').server;

const paths = {
    APP_SRC: 'gui',
    APP_BUILD: 'build',
    APP_DIST: 'dist'
};
paths.APP_ALL = `${paths.APP_SRC}/**/*`;

// Tasks with webpack
/*requireDir('./script/gulp', {
  recurse: true,
  duplicates: true,
});*/

gulp.task('start:build', function () {
    // Start browser process
    //electron.start();
    console.log('start');

    const server = electronConnect.create({
        path: './' + paths.APP_BUILD,
        stopOnClose: true
    });
    server.start();
    //const restart = () => server.restart();
    //const reload = () => server.reload();

    // Restart browser process
    gulp.watch(`${paths.APP_SRC}/main.js`, [
        'build_app:main',
        server.restart()
    ]);

    gulp.watch(`${paths.APP_SRC}/main_process/**/*.js`, [
        'build_app:main_process',
        server.restart()
    ]);

    // Reload renderer process
    gulp.watch([
        'app/index.html'
    ], [
        'copy_html_index',
        '_inject:bower',
        '_inject:app_js',
        'transform_html:index',
        server.reload()
    ]);

    gulp.watch([
        'app/angular_app/**/*.scss',
        '!app/angular_app/app/app.scss',
        '!app/angular_app/bower_components/**',
        '!app/angular_app/**/node_modules/**'
    ], [
        '_convert:scss',
        server.reload()
    ]);

    gulp.watch([
        'app/angular_app/**/*.js',
        '!app/angular_app/bower_components/**',
        '!app/angular_app/**/node_modules/**'
    ], [
        'build_app:renderer_process',
        server.reload()
    ]);

    gulp.watch([
        'app/angular_app/**/*.html',
    ], [
        'copy_html_files',
        server.reload()
    ]);

});

gulp.task('_inject:scss', () => {
    // Inject all *.scss into app.scss
    return gulp.src(`${paths.APP_SRC}/angular_app/app/app.scss`)
        .pipe(plugins.inject(
            gulp.src(_.union([`!app/angular_app/app/*.scss`], [
                `app/angular_app/app/**/*.scss`,
                `app/angular_app/assets/scss/**/*.scss`,
                `app/angular_app/common/**/*.scss`,
                `app/angular_app/components/**/*.scss`
            ]), {
                read: false
            }), {
                transform: (filepath) => {
                    let newPath = filepath
                        .replace(`/app/angular_app/app/`, '')
                        .replace(`/app/angular_app/assets/`, '../assets/')
                        .replace(`/app/angular_app/common/`, '../common/')
                        .replace(`/app/angular_app/components/`, '../components/')
                        //.replace(`/${clientPath}/`, '../')
                        //.replace(`/${clientPath}/components/`, '../components/')
                        //.replace(/_(.*).scss/, (match, p1, offset, string) => p1)
                        .replace('.scss', '');
                    return `@import '${newPath}';`;
                }
            }))
        .pipe(gulp.dest(`${paths.APP_SRC}/angular_app/app`));
});

let styles = lazypipe()
    .pipe(plugins.sourcemaps.init)
    .pipe(plugins.sass)
    //.pipe(plugins.rubySass)

    .pipe(plugins.autoprefixer, {
        browsers: ['last 1 version']
    })
    .pipe(plugins.sourcemaps.write, '.');

gulp.task('_convert:scss', () => {
    return gulp.src(`${paths.APP_SRC}/angular_app/app/app.scss`)
        .pipe(styles().on('error', sass.logError))
        // We use ../../ instead of ../ because we use /app/themes/app.css instead of /app/app.css from the HTML of front
        //.pipe(plugins.replace('url(../bower_components', 'url(../../bower_components'))
        //.pipe(plugins.replace('url("../bower_components', 'url("../../bower_components'))
        .pipe(gulp.dest(`${paths.APP_BUILD}/angular_app/app`));
});

gulp.task('_convert:scss_loading', () => {
    return gulp.src(`${paths.APP_SRC}/loading.scss`)
        .pipe(styles().on('error', sass.logError))
        // We use ../../ instead of ../ because we use /app/themes/app.css instead of /app/app.css from the HTML of front
        //.pipe(plugins.replace('url(../bower_components', 'url(../../bower_components'))
        //.pipe(plugins.replace('url("../bower_components', 'url("../../bower_components'))
        .pipe(gulp.dest(`${paths.APP_BUILD}`));
});

gulp.task('styles', (callback) => {
    runSequence('_inject:scss', '_convert:scss', '_convert:scss_loading', callback)
})

gulp.task('build_with_libs', (callback) => {
    runSequence(
        'copy_static_files',
        'copy_html_index',
        'copy_bower',
        'copy_node_modules',
        'build_app:renderer_process',
        'build_app:main',
        'build_app:main_process',
        '_inject:bower',
        '_inject:app_js',
        'transform_html:index',
        'transform_html:loading',
        callback);
    //runSequence('clean', ['build-cli', 'build_app', 'build-tests'], callback);
});

gulp.task('build_without_libs', (callback) => {
    runSequence(
        'copy_static_files',
        'copy_html_index',
        //'copy_bower',
        //'copy_node_modules',
        'build_app:renderer_process',
        'build_app:main',
        'build_app:main_process',
        '_inject:bower',
        '_inject:app_js',
        'transform_html:index',
        'transform_html:loading',
        callback);
    //runSequence('clean', ['build-cli', 'build_app', 'build-tests'], callback);
});

gulp.task('build_app:renderer_process', () => {
    return gulp.src(`${paths.APP_SRC}/angular_app/**/*.js`)
        //.pipe(plugins.sourcemaps.init())
        .pipe(plugins.babel()) // No options because they are already mentioned on the package.js
        //.pipe(plugins.replace("'use strict';", ''))
        //.pipe(plugins.concat('bundle.js'))
        //.pipe(plugins.sourcemaps.write('.'))
        .pipe(gulp.dest(`${paths.APP_BUILD}/angular_app`));
});

gulp.task('build_app:main', () => {
    return gulp.src(`${paths.APP_SRC}/main.js`)
        .pipe(plugins.babel()) // No options because they are already mentionned on the package.js
        .pipe(gulp.dest(`${paths.APP_BUILD}`));
});

gulp.task('build_app:main_process', () => {
    return gulp.src(`${paths.APP_SRC}/main_process/**/*.js`)
        .pipe(plugins.babel()) // No options because they are already mentionned on the package.js
        .pipe(gulp.dest(`${paths.APP_BUILD}/main_process`));
});

// inject bower components => bower:js & bower:css
gulp.task('_inject:bower', () => {
    return gulp.src(`${paths.APP_BUILD}/index.html`)
        .pipe(wiredep({
            bowerJson: require(`./${paths.APP_BUILD}/bower.json`),
            directory: `${paths.APP_BUILD}/bower_components`,
            //dependencies: true,
            exclude: [
                '/json3/',
                '/es5-shim/',
                /underscore\.js/,
                /jquery\.js/,
                /jquery\.min\.js/,
            ],
            //ignorePath: './dist/bower.json',
            onError: function (err) {
                console.log('onError', err);
                // If not overridden, an error will throw.

                // err = Error object.
                // err.code can be:
                //   - "PKG_NOT_INSTALLED" (a Bower package was not found)
                //   - "BOWER_COMPONENTS_MISSING" (cannot find the `bower_components` directory)
            },

            onFileUpdated: function (filePath) {
                //console.log('onFileUpdated', filePath);
            },

            onPathInjected: function (fileObject) {
                //console.log('onPathInjected', fileObject);
                // fileObject.block = 'type-of-wiredep-block' ('js', 'css', etc)
                // fileObject.file = 'name-of-file-that-was-updated'
                // fileObject.path = 'path-to-file-that-was-injected'
            },

            onMainNotFound: function (pkg) {
                console.log('onMainNotFound', pkg);
                process.exit(1);
                // pkg = 'name-of-bower-package-without-main'
            },
            fileTypes: {
                html: {
                    block: /(([ \t]*)<!--\s*bower:*(\S*)\s*-->)(\n|\r|.)*?(<!--\s*endbower\s*-->)/gi,
                    detect: {
                        js: /<script.*src=['"]([^'"]+)/gi,
                        css: /<link.*href=['"]([^'"]+)/gi
                    },
                    replace: {
                        js: function (filePath) {
                            if (filePath.substr(-3) === '.js') {
                                console.log('js: ' + filePath);
                                if (filePath.indexOf('.min') === -1) {
                                    var minFilePath = filePath.replace('.js', '.min.js');
                                    var fullPath = path.join(paths.APP_SRC, '/', minFilePath);
                                    //console.log('fullPath', fullPath);
                                    if (fs.existsSync(fullPath) === false) {
                                        return `<script type="text/javascript" src="${filePath}"></script>`;
                                    } else {
                                        return `<script type="text/javascript" src="${minFilePath}"></script>`;
                                    }
                                }
                                return `<script type="text/javascript" src="${filePath}"></script>`;
                            }
                        },
                        css: function (filePath) {
                            if (filePath.substr(-4) === '.css') {
                                console.log('css: ' + filePath);
                                if (filePath.indexOf('.min') === -1) {
                                    var minFilePath = filePath.replace('.css', '.min.css');
                                    var fullPath = path.join(paths.APP_SRC, '/', minFilePath);
                                    if (fs.existsSync(fullPath) === false) {
                                        return `<link rel="stylesheet" href="${filePath}">`;
                                    } else {
                                        return `<link rel="stylesheet" href="${minFilePath}">`;
                                    }
                                }
                                return `<link rel="stylesheet" href="${filePath}">`;
                            } else if (filePath.substr(-5) === '.scss') {
                                console.log('scss: ' + filePath);
                            }
                        }
                    }
                }
            }
        }))
        .pipe(gulp.dest(paths.APP_BUILD + '/'));
});

function sortModulesFirst(a, b) {
    var module = /\.module\.js$/;
    var aMod = module.test(a.path);
    var bMod = module.test(b.path);
    // inject *.module.js first
    if (aMod === bMod) {
        // either both modules or both non-modules, so just sort normally
        if (a.path < b.path) {
            return -1;
        }
        if (a.path > b.path) {
            return 1;
        }
        return 0;
    } else {
        return (aMod ? -1 : 1);
    }
}

// inject app js files => injector:js
gulp.task('_inject:app_js', () => {
    return gulp.src(`${paths.APP_BUILD}/index.html`)
        .pipe(plugins.inject(
            gulp.src([
                `${paths.APP_BUILD}/angular_app/**/*.js`,
                `!${paths.APP_BUILD}/angular_app/**/*.{spec,mock}.js`,
                `!${paths.APP_BUILD}/angular_app/tests/**`
            ], {
                read: false
            })
            .pipe(plugins.sort(sortModulesFirst)), {
                starttag: '<!-- injector:js -->',
                endtag: '<!-- endinjector -->',
                transform: (filepath) => '<script type="text/javascript" src="' + filepath.replace(`/${paths.APP_BUILD}/`, '') + '"></script>'
            }))
        .pipe(gulp.dest(paths.APP_BUILD));
});

gulp.task('transform_html:index', () => {
    //return gulp.src(`${paths.APP_SRC}/index.html`)
    return gulp.src(`${paths.APP_BUILD}/index.html`)
        .pipe(plugins.replace('app/app.scss', 'app/app.css'))
        .pipe(plugins.replace('bower_components/angular/angular.min.js', 'bower_components/angular/angular.js'))
        .pipe(gulp.dest(paths.APP_BUILD));
});

gulp.task('transform_html:loading', () => {
    //return gulp.src(`${paths.APP_SRC}/index.html`)
    return gulp.src(`${paths.APP_BUILD}/loading.html`)
        .pipe(plugins.replace('loading.scss', 'loading.css'))
        .pipe(gulp.dest(paths.APP_BUILD));
});

gulp.task('clean:build', (callback) => {
    //del(PATHS.CLI_DEST).then(() => {
    del(paths.APP_BUILD).then(() => {
        //del(PATHS.TEST_DEST).then(() => {
        callback();
        //});
    });
    //});
});

gulp.task('clean:dist', (callback) => {
    //del(PATHS.CLI_DEST).then(() => {
    del(paths.APP_DIST).then(() => {
        //del(PATHS.TEST_DEST).then(() => {
        callback();
        //});
    });
    //});
});

gulp.task('copy_static_files', () => {
    return gulp.src([
            `${paths.APP_ALL}*.{html,!js,css,otf,ttf,eot,svg,woff,woff2,json,png}`,
            `!${paths.APP_SRC}/bower_components/**`,
            `!${paths.APP_SRC}/node_modules/**`
        ])
        .pipe(gulp.dest(paths.APP_BUILD));
});

gulp.task('copy_html_files', () => {
    return gulp.src([
            `${paths.APP_ALL}*.html`,
            `!${paths.APP_SRC}/index.html`,
            `!${paths.APP_SRC}/bower_components/**`,
            `!${paths.APP_SRC}/node_modules/**`
        ])
        .pipe(gulp.dest(paths.APP_BUILD));
});

gulp.task('copy_html_index', () => {
    return gulp.src(`${paths.APP_SRC}/index.html`)
        .pipe(gulp.dest(paths.APP_BUILD));
});

gulp.task('copy_bower', () => {
    var options = {
        continueOnError: false, // default = false, true means don't emit error event
        pipeStdout: false, // default = false, true means stdout is written to file.contents
        customTemplatingThing: "test" // content passed to gutil.template()
    };
    var reportOptions = {
        err: true, // default = true, false means don't write err
        stderr: true, // default = true, false means don't write stderr
        stdout: true // default = true, false means don't write stdout
    }
    // --production
    return gulp.src(`${paths.APP_BUILD}`)
        //.pipe(exec(`cd ${paths.APP_BUILD} && npm install && cd node_modules/about-window && npm run dep && npm run build`, options))
        .pipe(exec(`cd ${paths.APP_BUILD} && bower install --production`, options))
        .pipe(exec.reporter(reportOptions));

    //return gulp.src([
    //  `${paths.APP_SRC}/bower_components/**`,
    //  `${paths.APP_SRC}/bower_components/**/.*`, // for .bower.json
    //  `!${paths.APP_SRC}/bower_components/**/*.{gzip,md,tar,tar.gz,txt,less,scss}`,
    //  `!${paths.APP_SRC}/bower_components/**/{license,LICENSE,Dockerfile}`,
    //])
    //  .pipe(gulp.dest(`${paths.APP_BUILD}/bower_components`));
});

gulp.task('copy_node_modules', () => {
    var options = {
        continueOnError: false, // default = false, true means don't emit error event
        pipeStdout: false, // default = false, true means stdout is written to file.contents
        customTemplatingThing: "test" // content passed to gutil.template()
    };
    var reportOptions = {
        err: true, // default = true, false means don't write err
        stderr: true, // default = true, false means don't write stderr
        stdout: true // default = true, false means don't write stdout
    }
    // --production
    return gulp.src(`${paths.APP_BUILD}`)
        //.pipe(exec(`cd ${paths.APP_BUILD} && npm install && cd node_modules/about-window && npm run dep && npm run build`, options))
        .pipe(exec(`cd ${paths.APP_BUILD} && yarn install --production`, options))
        .pipe(exec.reporter(reportOptions));
});

//gulp.task('default', ['build', 'start:build']);
gulp.task('default', (callback) => {
    runSequence(
        'compile:build',
        'start:build',
        callback)
})

gulp.task('compile:build', (callback) => {
    runSequence(
        'clean:build',
        'build_with_libs',
        'styles',
        callback)
})

gulp.task('reload_source', (callback) => {
    runSequence(
        //'copy_bower',
        'copy_static_files',
        //'copy_node_modules',
        'build_app:renderer_process',
        'build_app:main',
        'build_app:main_process',
        '_inject:bower',
        '_inject:app_js',
        'transform_html:index',
        'transform_html:loading',
        'styles',
        'start:build',
        callback)
})

gulp.task('copy_build_to_dist', () => {
    var options = {
        continueOnError: false, // default = false, true means don't emit error event
        pipeStdout: false, // default = false, true means stdout is written to file.contents
        customTemplatingThing: "test" // content passed to gutil.template()
    };
    var reportOptions = {
        err: true, // default = true, false means don't write err
        stderr: true, // default = true, false means don't write stderr
        stdout: true // default = true, false means don't write stdout
    }
    return gulp.src(__dirname)
        .pipe(exec(`cp -R ${paths.APP_BUILD} ${paths.APP_DIST}`, options))
        .pipe(exec.reporter(reportOptions));
});

gulp.task('clean_html_index', () => {
    return gulp.src(`${paths.APP_BUILD}/index.html`)
        .pipe(plugins.useref())
        .pipe(gulp.dest(`${paths.APP_DIST}`));
});

gulp.task('remove_unnecessary_files', (callback) => {
    // Never remove *.json files (package.json are very important and some others files for libraries)
    del([
        `${paths.APP_DIST}/**/*.{gzip,md,tar,tar.gz,txt,less,scss,lock,ts}`,
        `${paths.APP_DIST}/**/{.gitignore,.npmignore,.*.json,LICENSE,license,AUTHORS,.babelrc,.travis.yml}`,
        `${paths.APP_DIST}/**/example`
    ]).then(paths => {
        callback();
        //console.log('Deleted files and folders:\n', paths.join('\n'));
    });
});

gulp.task('compress:dist', () => {
    gulp.src([
            `${paths.APP_DIST}/*.js`,
            `${paths.APP_DIST}/**/*.js`
        ])
        .pipe(plugins.minify({
            ext: {
                //src:'-debug.js',
                min: '.js'
            },
            exclude: [
                'node-machine-id',
                'node-uuid',
                'mkdirp',
                'when',
                'diskdb',
                'semantic'
            ],
            ignoreFiles: ['.combo.js', '-min.js', '.min.js']
        }))
        .pipe(gulp.dest(`${paths.APP_DIST}`))
});

gulp.task('minify_css:dist', () => {
    return gulp.src([
            `!${paths.APP_DIST}/bower_components/semantic/**/*.css`,
            `${paths.APP_DIST}/**/*.css`
        ])
        .pipe(cleanCSS())
        .pipe(gulp.dest(`${paths.APP_DIST}`));
});

gulp.task('compile:dist', (callback) => {
    runSequence(
        'clean:dist',
        'copy_build_to_dist',
        'clean_html_index',
        'remove_unnecessary_files',
        //'compress:dist', // Disabled because the $ gulp compile:dist crashes
        'minify_css:dist',
        callback)
})

gulp.task('start:dist', () => {
    var options = {
        continueOnError: false, // default = false, true means don't emit error event
        pipeStdout: false, // default = false, true means stdout is written to file.contents
        customTemplatingThing: "test" // content passed to gutil.template()
    };
    var reportOptions = {
        err: true, // default = true, false means don't write err
        stderr: true, // default = true, false means don't write stderr
        stdout: true // default = true, false means don't write stdout
    }
    return gulp.src(`${paths.APP_DIST}`)
        .pipe(exec(`electron .`, options))
        .pipe(exec.reporter(reportOptions));
})