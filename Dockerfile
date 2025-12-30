FROM registry.100credit.cn/centos7.2/nginx-1.18:v1
WORKDIR /opt/
COPY dist/ /opt/html/
CMD ["bash","/opt/nginx-start.sh"]
