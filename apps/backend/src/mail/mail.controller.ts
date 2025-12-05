import { Controller, Post } from '@nestjs/common';
import { MailService } from './mail.service.js';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Mail')
@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  /**
   * Send a dummy/test email
   * POST /mail/send/dummy
   */
  @Post('send/dummy')
  @ApiOperation({ summary: 'Send a dummy/test email' })
  async sendDummyMail() {
    await this.mailService.sendDummyMail();
    return { success: true, message: 'Dummy email sent successfully' };
  }
}
