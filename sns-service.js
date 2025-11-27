import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import { fromEnv } from "@aws-sdk/credential-provider-env";
import crypto from "crypto";

// Configure SNS Client
const snsClient = new SNSClient({
  region: process.env.AWS_REGION,
  credentials: fromEnv()
});

const otpStore = new Map();

const generateOTP = () => crypto.randomInt(100000, 999999).toString();

export const generateAndSendOTP = async (phoneNumber) => {
  const otp = generateOTP();
  otpStore.set(phoneNumber, {
    otp,
    expires: Date.now() + 300000 // 5 minutes
  });

  const params = {
    PhoneNumber: phoneNumber,
    Message: `Your OTP is: ${otp}`,
    MessageAttributes: {
      'AWS.SNS.SMS.SenderID': {
        DataType: 'String',
        StringValue: 'CARRENTAL'
      }
    }
  };

  try {
    const command = new PublishCommand(params);
    await snsClient.send(command);
    return true;
  } catch (error) {
    console.error("SNS Error:", error);
    throw new Error('Failed to send SMS');
  }
};

export const verifyOTP = (phoneNumber, userOTP) => {
  const stored = otpStore.get(phoneNumber);
  return stored && 
         stored.otp === userOTP && 
         Date.now() < stored.expires;
};