pipeline {
    agent any

    parameters {
        booleanParam(
            name: 'DEPLOY',
            defaultValue: false,
            description: '是否部署至服务器'
        )
        choice(
            name: 'SERVER_ENV',
            choices: ['Dev.235', 'HK.138', 'Pord.13', 'Test.188','HK.129'],
            description: '选择服务器环境'
        )
        choice(
            name: 'BUILD_ENV',
            choices: ['jz0901', 'dev'],
            description: '选择构建环境'
        )
        choice(
            name: 'PACKAGE_MANAGER',
            choices: ['pnpm', 'yarn', 'npm'],
            description: '选择包管理器'
        )
        booleanParam(
            name: 'CLEAN_BUILD',
            defaultValue: false,
            description: '是否清理构建'
        )
      
    }

    environment {
        NODE_HOME = "/www/jenkins/nodejs/node-v20.19.5"
        PATH = "${env.NODE_HOME}/bin:${env.PATH}"
        PROJECT_NAME = 'jz_helper'
        PROJECT_PORT = 3003
        DEPLOY_PATH = "/www/workspace/${env.PROJECT_NAME}"
        // 生产环境配置
        PROD_SERVER_USER = "jenkins"
        PROD_DEPLOY_PATH = "/var/www/workspace/${env.PROJECT_NAME}"
        PROD_PROJECT_PORT = 3003
    }

    stages {
        stage('代码检出') {
            steps {
                checkout scm
                sh 'git log -1 --oneline'
                script {
                    echo "当前分支: ${env.BRANCH_NAME}"
                }
            }
        }

        stage('Node环境配置') {
            steps {
                script {
                    echo "=== Node环境配置 ==="
                    
                    // 检查Node.js版本
                    sh '''
                        echo "当前Node.js版本:"
                        node -v
                        echo "当前npm版本:"
                        npm -v
                    '''
                    
                    // 检查并安装包管理器
                    if (params.PACKAGE_MANAGER == 'pnpm') {
                        sh '''
                            echo "检查pnpm安装状态..."
                            if command -v pnpm >/dev/null 2>&1; then
                                echo "pnpm已安装，版本:"
                                pnpm -v
                            else
                                echo "安装pnpm..."
                                npm install -g pnpm
                                echo "pnpm安装完成，版本:"
                                pnpm -v
                            fi
                        '''
                    } else if (params.PACKAGE_MANAGER == 'yarn') {
                        sh '''
                            echo "检查yarn安装状态..."
                            if command -v yarn >/dev/null 2>&1; then
                                echo "yarn已安装，版本:"
                                yarn -v
                            else
                                echo "安装yarn..."
                                npm install -g yarn
                                echo "yarn安装完成，版本:"
                                yarn -v
                            fi
                        '''
                    }
                }
            }
        }

        stage('依赖安装') {
            steps {
                script {
                    echo "=== 依赖安装 ==="
                    echo "使用包管理器: ${params.PACKAGE_MANAGER}"
                    
                    if (params.CLEAN_BUILD) {
                        echo "清理node_modules和缓存"
                        sh "rm -rf node_modules package-lock.json yarn.lock pnpm-lock.yaml .nuxt"
                    }
                    
                    // 根据选择的包管理器安装依赖
                    if (params.PACKAGE_MANAGER == 'pnpm') {
                        sh "pnpm install"
                    } else if (params.PACKAGE_MANAGER == 'yarn') {
                        sh "yarn install"
                    } else {
                        sh "npm install"
                    }
                    
                    echo "依赖安装完成"
                }
            }
        }

        stage('构建项目') {
            steps {
                script {
                    echo "=== 构建项目 ==="
                    echo "构建环境: ${params.BUILD_ENV}"
                    echo "包管理器: ${params.PACKAGE_MANAGER}"
                    
                    // 根据选择的包管理器和环境进行构建
                    def buildCommand = ""
                    if (params.PACKAGE_MANAGER == 'pnpm') {
                        buildCommand = "pnpm build:${params.BUILD_ENV}"
                    } else if (params.PACKAGE_MANAGER == 'yarn') {
                        buildCommand = "yarn build:${params.BUILD_ENV}"
                    } else {
                        buildCommand = "npm run build:${params.BUILD_ENV}"
                    }
                    
                    echo "执行构建命令: ${buildCommand}"
                    sh buildCommand
                    
                    echo "构建完成，检查构建产物"
                    sh "ls -la .output/"
                }
            }
        }

        stage('制品归档') {
            steps {
                script {
                    // 归档构建产物
                    archiveArtifacts artifacts: '.output/**', fingerprint: true
                    
                    // 创建部署包
                    sh '''
                        mkdir -p deploy-package/output
                        cp -r .output/** deploy-package/output/
                        echo "部署包内容:"
                        ls -la deploy-package/
                    '''
                    
                    // 归档部署包
                    archiveArtifacts artifacts: 'deploy-package/**', fingerprint: true
                }
            }
        }

        stage('创建部署Tag') {
            when {
                expression { params.DEPLOY }
            }
            steps {
                script {
                    echo "=== 创建部署Tag ==="

                    // 获取当前分支名称
                    def currentBranch = env.BRANCH_NAME

                    // 获取时间戳
                    def timestamp = sh(
                        script: 'date +"%Y%m%d_%H%M%S"',
                        returnStdout: true
                    ).trim()

                    // 清理分支名称，替换特殊字符
                 //   def cleanBranchName = currentBranch.replaceAll(/[^a-zA-Z0-9._-]/, '_')

                    // 创建tag名称
                    def tagName = "${currentBranch}_${timestamp}"

                    echo "当前分支: ${currentBranch}"
                    echo "创建环境: ${params.SERVER_ENV}"
                    echo "创建tag: ${tagName}"

                    // 创建tag
                    sh """
                        git tag -a ${tagName} -m "部署tag - 分支: ${currentBranch}, 时间: ${timestamp}"
                        git push origin ${tagName}
                    """

                    echo "Tag ${tagName} 创建并推送成功"

                    // 将tag名称设置为环境变量供后续使用
                    env.DEPLOY_TAG = tagName
                }
            }
        }

        stage('本地环境部署') {
            when {
                allOf {
                    expression { params.DEPLOY }
                    expression { params.SERVER_ENV == 'Pord.13' }
                }
            }
            steps {
                script {
                    echo "=== 部署到本地环境 ==="
                    echo "部署路径: ${env.DEPLOY_PATH}"
                    if (env.DEPLOY_TAG) {
                        echo "部署Tag: ${env.DEPLOY_TAG}"
                    }
                    
                    sh """
                        # 创建备份目录
                        BACKUP_DIR="${env.DEPLOY_PATH}/backup/\$(date +%Y%m%d_%H%M%S)"
                        echo "创建备份目录: \${BACKUP_DIR}"
                        mkdir -p "\${BACKUP_DIR}"
                        
                        # 备份现有文件
                        if [ -d "${env.DEPLOY_PATH}/current" ]; then
                            echo "备份现有文件..."
                            cp -r "${env.DEPLOY_PATH}/current/"** "\${BACKUP_DIR}/" 2>/dev/null || true
                            echo "备份完成"
                        else
                            echo "未找到现有部署文件，首次部署"
                            mkdir -p "${env.DEPLOY_PATH}/current"
                        fi
                        
                        # 部署新文件
                        echo "部署新文件..."
                        rm -rf "${env.DEPLOY_PATH}/current/.output"*
                        # mkdir -p "${env.DEPLOY_PATH}/current/.output"
                        cp -r deploy-package/** "${env.DEPLOY_PATH}/current/"
                        mv "${env.DEPLOY_PATH}/current/output" "${env.DEPLOY_PATH}/current/.output"
                        echo "文件部署完成"
                        cd "${env.DEPLOY_PATH}/current"
                        ls -al .output/
                        
                        # 检查ecosystem.config.js文件是否存在
                        if [ ! -f "ecosystem.config.js" ]; then 
                            echo "ecosystem.config.js文件不存在，创建配置文件..." 
                            # 创建配置文件 
                            cat > ecosystem.config.js << EOF
module.exports = { 
    apps: [{ 
        name: "${env.PROJECT_NAME}", 
        exec_mode: "cluster", 
        watch : false, 
        max_memory_restart: "500M", 
        instances: "2", 
        script: "./.output/server/index.mjs", 
        kill_timeout: 3000, 
        ignore_watch: ["node_modules"], 
        log_date_format: "YYYY-MM-DD HH:mm:ss", 
        env: { 
            PORT: ${env.PROJECT_PORT}, 
        } 
    }] 
}
EOF
                            echo "ecosystem.config.js文件创建完成" 
                        else 
                            echo "ecosystem.config.js文件已存在，跳过创建" 
                        fi
                        echo "完成检查ecosystem.config.js"
                        # 检查进程是否存在
                        if sudo pm2 list | grep "${env.PROJECT_NAME}"; then
                            echo "重启现有进程..."
                            sudo pm2 restart "${env.PROJECT_NAME}"
                        else
                            echo "创建新的pm2进程..."
                            # 启动应用
                            sudo pm2 start ecosystem.config.js
                        fi
                        
                        # 保存pm2配置
                        sudo pm2 save
                        sudo pm2 startup
                        
                        echo "部署完成，检查进程状态:"
                        sudo pm2 list
                    """
                }
            }
        }

        stage('远程服务器环境部署') {
            when {
                allOf {
                    expression { params.DEPLOY }
                    expression { params.SERVER_ENV != 'Pord.13' }
                }
            }
            steps {
                script {

                    // 保存到局部变量,便于SSH脚本中使用
                    def deployPath = env.PROD_DEPLOY_PATH
                    if (params.SERVER_ENV == 'Dev.235' || params.SERVER_ENV == 'Test.188') {
                        deployPath = env.DEPLOY_PATH
                        echo "调整部署路径: ${deployPath}"
                    }

                    echo "=== 部署到远程服务器环境 ==="
                    echo "服务器: ${env.SERVER_ENV}"
                    echo "部署路径: ${deployPath}"
                    if (env.DEPLOY_TAG) {
                        echo "部署Tag: ${env.DEPLOY_TAG}"
                    }
                    // 创建生产环境部署包
                    sh """                    
                    ls -al ./
                         # 创建远程服务器配置文件
                        cat > ./deploy-package/ecosystem.config.js << EOF
module.exports = { 
    apps: [{ 
        name: "${env.PROJECT_NAME}", 
        exec_mode: "cluster", 
        watch : false, 
        max_memory_restart: "500M", 
        instances: "2", 
        script: "./.output/server/index.mjs", 
        kill_timeout: 3000, 
        ignore_watch: ["node_modules"], 
        log_date_format: "YYYY-MM-DD HH:mm:ss", 
        env: { 
            PORT: ${env.PROD_PROJECT_PORT}, 
        } 
    }] 
}
EOF
                        echo "远程服务器环境部署包准备完成"
                        ls -la deploy-package/
                    """
                    
                    // 打包部署包为tar文件
                    sh """
                        echo "开始打包部署包..."
                        tar -czf ${env.PROJECT_NAME}.tar.gz deploy-package/
                        echo "打包完成，检查tar文件:"
                        ls -la *.tar.gz
                    """
                    
                    // 上传tar包到生产服务器
                    sh """
                        echo "开始上传tar包到生产服务器..."
                        DEPLOY_TAR_FILE=\$(ls ${env.PROJECT_NAME}.tar.gz)
                        echo "上传文件: \${DEPLOY_TAR_FILE}"
                        
                        # 使用scp上传tar包
                        scp \${DEPLOY_TAR_FILE} ${env.PROD_SERVER_USER}@${env.SERVER_ENV}:${deployPath}/
                        
                        echo "tar包上传完成，开始远程部署..."
                        # 远程执行部署脚本
                        ssh ${env.PROD_SERVER_USER}@${env.SERVER_ENV} << 'EOF'
                            cd ${deployPath}
                            
                            # 获取上传的tar包文件名
                            DEPLOY_TAR_FILE=\$(ls ${env.PROJECT_NAME}.tar.gz)
                            echo "找到部署包: \${DEPLOY_TAR_FILE}"
                            
                            # 创建备份目录
                            BACKUP_DIR="backup/\$(date +%Y%m%d_%H%M%S)"
                            echo "创建备份目录: \${BACKUP_DIR}"
                            mkdir -p "\${BACKUP_DIR}"
                            
                            # 备份现有文件（打包成tar备份）
                            if [ -d "current" ] && [ "\$(ls -A current)" ]; then
                                echo "开始备份现有文件..."
                                BACKUP_TAR="\${BACKUP_DIR}/backup-\$(date +%Y%m%d_%H%M%S).tar.gz"
                                tar -czf "\${BACKUP_TAR}" -C current .
                                echo "备份完成: \${BACKUP_TAR}"
                                echo "备份文件大小: \$(du -h "\${BACKUP_TAR}" | cut -f1)"
                            else
                                echo "未找到现有部署文件或目录为空，首次部署"
                                mkdir -p current
                            fi
                            
                            # 清理当前部署目录
                            echo "清理当前部署目录..."
                            rm -rf ./current
                            
                            # 解压新的部署包
                            echo "开始解压新的部署包..."
                            tar -xzf "\${DEPLOY_TAR_FILE}" -C ./
                            echo "解压完成"
                            
                            # 清理临时tar包
                            rm -f "\${DEPLOY_TAR_FILE}"
                            mv ./deploy-package ./current
                            cd ./current/
                            echo "部署包内容:"
                            ls -la
                            
                            # 移动文件到current目录
                            echo "移动文件到部署目录..."
                            mv ./output ./.output
                           
                            cd ${deployPath}/current
                            echo "最终部署目录内容:"
                            ls -la ./                            
                            # 创建启动脚本
                            cat > deploy.sh << 'SCRIPTEOF'
#!/bin/bash
echo "开始部署应用..."
cd ${deployPath}/current

# 检查进程是否存在
if sudo pm2 list | grep "${env.PROJECT_NAME}"; then
    echo "重启现有进程..."
    sudo pm2 restart "${env.PROJECT_NAME}"
else
    echo "创建新的pm2进程..."
    # 启动应用
    sudo pm2 start ecosystem.config.js
fi

# 保存pm2配置
sudo pm2 save

echo "部署完成，检查进程状态:"
sudo pm2 list
SCRIPTEOF
                            
                            chmod +x deploy.sh
                            
                            # 执行部署脚本
                            ./deploy.sh
                            
                            # 检查部署结果
                            DEPLOY_RESULT=\$?
                            if [ \$DEPLOY_RESULT -eq 0 ]; then
                                echo "✅ 部署成功完成"
                            else
                                echo "❌ 部署失败，退出码: \$DEPLOY_RESULT"
                                exit \$DEPLOY_RESULT
                            fi
EOF
                    """
                    
                    // 清理本地tar包
                    sh """
                        echo "清理本地tar包..."
                        rm -f ${env.PROJECT_NAME}.tar.gz
                        echo "清理完成"
                    """
                    
                    echo "生产环境部署流程执行完成"
                }
            }
        }
    }

    post {
        always {
            // 清理工作空间
            cleanWs(cleanWhenNotBuilt: false, 
                    deleteDirs: true, 
                    disableDeferredWipeout: true, 
                    notFailBuild: true, 
                    patterns: [[pattern: 'node_modules', type: 'EXCLUDE']])
            
            echo ""
            echo "构建信息:"
            echo "项目: ${PROJECT_NAME}"
            echo "服务器环境: ${params.SERVER_ENV}"
            echo "构建环境: ${params.BUILD_ENV}"
            echo "包管理器: ${params.PACKAGE_MANAGER}"
            echo "构建结果: ${currentBuild.result ?: 'SUCCESS'}"
            echo "构建URL: ${env.BUILD_URL}"
            echo ""            
        }
        success {
            echo '构建成功!'
        }
        failure {
            echo '构建失败!'
        }
        unstable {
            echo '构建不稳定!'
        }
    }
}