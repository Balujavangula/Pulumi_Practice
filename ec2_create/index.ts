import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";
import * as awsx from "@pulumi/awsx";

// Create a new security group allowing SSH and HTTP
const securityGroup = new aws.ec2.SecurityGroup("web-sg", {
    description: "Allow SSH and HTTP access",
    ingress: [
        { protocol: "tcp", fromPort: 22, toPort: 22, cidrBlocks: ["192.168.0.0/24"] },
        { protocol: "tcp", fromPort: 80, toPort: 80, cidrBlocks: ["192.168.1.0/24"] },
    ],
    egress: [
        { protocol: "-1", fromPort: 0, toPort: 0, cidrBlocks: ["0.0.0.0/0"] },
    ],
});

// Get the latest Amazon Linux 2 AMI
const ami = aws.ec2.getAmi({
    mostRecent: true,
    owners: ["amazon"],
    filters: [{ name: "name", values: ["amzn2-ami-hvm-*-x86_64-gp2"] }],
});

// Create EC2 instance
const server = new aws.ec2.Instance("my-ec2-instance", {
    instanceType: "t2.micro",
    ami: ami.then(ami => ami.id),
    vpcSecurityGroupIds: [securityGroup.id],
    tags: {
        Name: "PulumiEC2Instance",
    },
});

// Export the public IP
export const publicIp = server.publicIp;
export const publicDns = server.publicDns;