---
title: "CHAPTER 15 — Chuỗi cung ứng phần mềm"
---

# CHAPTER 15 — Chuỗi cung ứng phần mềm

Việc triển khai nền tảng Kubernetes không bao giờ nên là mục tiêu của nhóm hoặc công ty của bạn (giả sử bạn không phải là nhà cung cấp hoặc nhà tư vấn!).  Đây có vẻ là một tuyên bố kỳ lạ đối với một cuốn sách dành riêng cho Kubernetes để thực hiện, nhưng hãy lùi lại một chút. Tất cả các công ty đều đang nỗ lực cung cấp *năng lực cốt* *lõi* của mình. Đây có thể là nền tảng thương mại điện tử, hệ thống giám sát SaaS hoặc trang web bảo hiểm. Các nền tảng như Kubernetes (và hầu hết mọi công cụ khác) tồn tại để *cho phép* mang lại giá trị kinh doanh cốt lõi, một sự thật thường bị các nhóm lãng quên khi thiết kế và triển khai các giải pháp CNTT.

Với suy nghĩ đó, chương này sẽ tập trung vào quy trình thực tế để lấy mã từ nhà phát triển đến sản xuất trên Kubernetes. Để bao quát tốt nhất từng giai đoạn mà chúng tôi cho là có liên quan, chúng tôi sẽ làm theo mô hình quy trình mà nhiều người quen thuộc. Trước tiên, chúng ta sẽ xem xét một số điều cần cân nhắc khi xây dựng hình ảnh vùng chứa (nội dung được triển khai của chúng tôi) từ mã nguồn.  Nếu bạn đang sử dụng Kubernetes hoặc các nền tảng container khác, có thể bạn sẽ quen với một số khái niệm trong phần này, nhưng hy vọng chúng tôi sẽ đề cập đến một số câu hỏi mà bạn có thể chưa xem xét. Nếu bạn *mới* sử dụng vùng chứa thì đây sẽ là một sự thay đổi mô hình từ cách bạn hiện đang xây dựng phần mềm (tệp WAR, tệp nhị phân Go, v.v.) sang suy nghĩ về hình ảnh vùng chứa và các sắc thái liên quan đến việc xây dựng và duy trì chúng. Một khi chúng ta đã xây dựng được tài sản của mình, chúng ta cần một nơi nào đó để lưu trữ chúng. Chúng ta sẽ thảo luận về các cơ quan đăng ký vùng chứa (ví dụ: DockerHub, Harbor, Quay) và chức năng mà chúng tôi cho là quan trọng khi chọn một cơ quan đăng ký.  Nhiều thuộc tính của cơ quan đăng ký vùng chứa có liên quan đến bảo mật và chúng ta sẽ thảo luận về các tùy chọn như quét hình ảnh, cập nhật và ký.

Cuối cùng, chúng ta sẽ dành chút thời gian để xem xét việc phân phối liên tục cũng như cách các phương pháp thực hành đó cũng như công cụ liên quan kết hợp với Kubernetes.  Chúng ta sẽ xem xét các ý tưởng mới nổi như GitOps (triển khai thông qua đồng bộ hóa trạng thái cụm từ kho git) và các phương pháp tiếp cận quy trình bắt buộc truyền thống hơn. Ngay cả khi bạn chưa chạy Kubernetes, bạn có thể đã xem xét và/hoặc giải quyết tất cả các lĩnh vực cấp cao vừa được đề cập (xây dựng, lưu trữ tài sản, triển khai). Điều hợp lý là mọi người đều có sự đầu tư và kiến thức chuyên môn về công cụ và phương pháp tiếp cận hiện có và chúng tôi rất hiếm khi gặp phải tình huống một tổ chức muốn bắt đầu lại toàn bộ chuỗi cung ứng phần mềm của mình. Một trong những điều chúng tôi sẽ cố gắng nhấn mạnh trong chương này là có những điểm chuyển giao rõ ràng trong quy trình và chúng tôi có thể chọn những cách tiếp cận hiệu quả nhất cho từng giai đoạn. Giống như nhiều chủ đề được đề cập trong cuốn sách này, hoàn toàn có thể (và được khuyến nghị) thực hiện những thay đổi tích cực *gia tăng* trong khi vẫn tập trung vào việc mang lại giá trị kinh doanh.

### Xây dựng hình ảnh vùng chứa

Trước khi có vùng chứa, chúng tôi sẽ đóng gói các ứng dụng dưới dạng mã nhị phân, nội dung nén hoặc mã nguồn thô để triển khai trên máy chủ. Điều này sẽ chạy độc lập hoặc bên trong máy chủ ứng dụng. Bên cạnh bản thân ứng dụng, chúng ta cần đảm bảo môi trường chứa các phần phụ thuộc chính xác và cấu hình có sẵn để ứng dụng chạy thành công trong môi trường mà chúng ta đang triển khai.

Trong môi trường dựa trên vùng chứa, hình ảnh vùng chứa là nội dung có thể triển khai. Nó không chỉ chứa bản thân ứng dụng nhị phân mà còn chứa môi trường thực thi và mọi phụ thuộc liên quan. Bản thân hình ảnh là một tập hợp nén gồm *các lớp hệ* *thống tệp* cùng với một số siêu dữ liệu, cùng tuân thủ Đặc tả hình ảnh của Sáng kiến vùng chứa mở (OCI). Đây là một tiêu chuẩn đã được thống nhất trong cộng đồng đám mây gốc để đảm bảo rằng việc xây dựng hình ảnh có thể được triển khai theo nhiều cách khác nhau (chúng ta sẽ thấy một số cách này trong các phần sau) trong khi vẫn tạo ra một tạo phẩm có thể chạy được bởi tất cả các thời gian chạy container khác nhau (bạn có thể tìm thêm thông tin về điều này trong Chương 3).

Thông thường, việc xây dựng hình ảnh vùng chứa bao gồm việc tạo Dockerfile mô tả hình ảnh và sử dụng Docker Engine để thực thi Dockerfile. Như đã nói, có một hệ sinh thái các công cụ (mỗi công cụ có cách tiếp cận riêng) mà bạn có thể sử dụng để tạo hình ảnh vùng chứa trong các tình huống khác nhau.  Để mượn khái niệm từ BuildKit (một công cụ như vậy, do Docker xây dựng), chúng ta có thể nghĩ đến việc xây dựng theo khía cạnh *frontend* và *backend*. *giao diện người dùng* là phương pháp xác định quy trình cấp cao sẽ được sử dụng để xây dựng hình ảnh, ví dụ: Dockerfile hoặc Buildpack (sẽ nói thêm về những quy trình này ở phần sau của chương này). *phụ trợ* là công cụ xây dựng thực tế lấy định nghĩa do *front- end* tạo ra và thực thi các lệnh trên hệ thống tệp để xây dựng hình ảnh.

Trong nhiều trường hợp, *phụ trợ* là daemon Docker, có thể không phù hợp với mọi trường hợp.  Ví dụ: nếu muốn chạy các bản dựng trong Kubernetes, chúng ta cần chạy trình nền Docker bên trong một vùng chứa (Docker trong Docker) hoặc gắn ổ cắm Docker Unix từ máy chủ vào vùng chứa bản dựng. Cả hai cách tiếp cận này đều có nhược điểm và trong trường hợp sau sẽ bộc lộ các vấn đề bảo mật tiềm ẩn.  Để giải quyết những vấn đề này, các chương trình phụ trợ xây dựng khác như Kaniko đã xuất hiện. Kaniko sử dụng cùng một *giao diện người dùng* (một Dockerfile) nhưng sử dụng các kỹ thuật khác nhau để tạo hình ảnh chi tiết, khiến nó trở thành một lựa chọn chắc chắn để chạy trong Kubernetes Pod. Khi quyết định cách bạn muốn xây dựng hình ảnh, bạn nên trả lời các câu hỏi sau:

- Can we run our builder as root?
- Chúng ta có ổn khi gắn ổ cắm Docker không?
- Chúng ta có quan tâm đến việc chạy một daemon không?
- Chúng ta có muốn chứa các bản dựng không?
- Chúng ta có muốn chạy chúng giữa các khối lượng công việc trong Kubernetes không?
- Chúng ta dự định tận dụng bộ nhớ đệm lớp đến mức nào?

• Lựa chọn công cụ của chúng tôi sẽ ảnh hưởng như thế nào đến việc phân phối các bản dựng?

- Chúng tôi muốn sử dụng  *giao diện người dùng* hoặc cơ chế định nghĩa hình ảnh nào?  Những gì được hỗ trợ?

Trong phần này, trước tiên chúng tôi sẽ đề cập đến một số mẫu và phản mẫu mà chúng tôi đã thấy khi xây dựng hình ảnh vùng chứa (Cloud Native Buildpacks) hy vọng sẽ giúp ích cho bạn trong hành trình xây dựng hình ảnh vùng chứa tốt hơn. Sau đó, chúng ta sẽ xem xét một phương pháp thay thế để xây dựng hình ảnh vùng chứa và cách tích hợp tất cả các kỹ thuật này vào một kênh dẫn.

Một câu hỏi thường được đặt ra sớm trong các tổ chức là Ai sẽ chịu trách nhiệm xây dựng hình ảnh?  Ngay từ khi Docker trở nên phổ biến, nó phần lớn được coi là một công cụ tập trung vào nhà phát triển.  Theo kinh nghiệm của chúng tôi, các tổ chức nhỏ hơn vẫn có các nhà phát triển chịu trách nhiệm viết Dockerfiles và xác định quy trình xây dựng cho hình ảnh ứng dụng của họ.  Tuy nhiên, khi các tổ chức tìm cách áp dụng các container (và Kubernetes) trên quy mô lớn, việc các nhà phát triển hoặc nhóm phát triển riêng lẻ đều tạo Dockerfile của riêng họ sẽ trở nên không bền vững. Thứ nhất, nó tạo ra thêm công việc cho các nhà phát triển, khiến họ rời xa trách nhiệm cốt lõi của mình và thứ hai, nó dẫn đến sự khác biệt lớn về hình ảnh được tạo ra mà không có hoặc có rất ít sự chuẩn hóa. Kết quả là, chúng tôi đang thấy một động thái hướng tới việc trừu tượng hóa quy trình xây dựng khỏi các nhóm phát triển và thay vào đó chuyển trách nhiệm sang các nhóm vận hành và nền tảng để triển khai các mẫu và công cụ *nguồn thành hình ảnh* nhận kho lưu trữ mã làm đầu vào và có khả năng tạo ra hình ảnh vùng chứa sẵn sàng di chuyển qua quy trình. Chúng ta sẽ thảo luận thêm về mô hình này trong “Cloud Native Buildpacks” trên trang 432. Tạm thời, chúng ta cũng thường thấy mô hình của các nhóm nền tảng

**Building Container Images** **|** **427** điều hành các hội thảo và/hoặc hỗ trợ các nhóm phát triển tạo Dockerfile và hình ảnh. Khi các tổ chức mở rộng quy mô, đây có thể là bước đầu tiên hiệu quả nhưng thường không bền vững do tỷ lệ giữa nhóm phát triển và nhân sự nền tảng.

## Phản mẫu hình ảnh cơ sở vàng

Trong lĩnh vực này, chúng tôi đã gặp phải một số mô hình phản đối thường là kết quả của việc các nhóm không điều chỉnh suy nghĩ của họ để nắm bắt các mô hình đã xuất hiện trong bối cảnh vùng chứa và đám mây. Có lẽ phổ biến nhất trong số này là khái niệm về hình ảnh *vàng* được định trước. Tình huống là trong môi trường tiền container, các hình ảnh cơ sở cụ thể (ví dụ: cơ sở CentOS được cấu hình sẵn) sẽ được phê duyệt để sử dụng trong một tổ chức và tất cả các ứng dụng đi vào sản xuất sẽ phải dựa trên hình ảnh đó. Cách tiếp cận này thường được áp dụng vì lý do *bảo mật* vì các công cụ và thư viện trong hình ảnh đã được kiểm tra kỹ lưỡng. Tuy nhiên, khi chuyển sang vùng chứa, các nhóm nhận thấy mình được giao nhiệm vụ phát minh lại bánh xe bằng cách lấy các hình ảnh ngược dòng hữu ích từ các bên thứ ba và nhà cung cấp rồi đặt lại các ứng dụng và cấu hình của họ vào chúng.

Điều này giới thiệu một số vấn đề liên quan. Đầu tiên, có công việc bổ sung liên quan đến chuyển đổi ban đầu từ hình ảnh ngược dòng sang phiên bản tùy chỉnh nội bộ. Thứ hai, nhóm nền tảng nội bộ hiện có trách nhiệm bảo trì để lưu trữ và duy trì những hình ảnh nội bộ này. Vì tình huống này có thể lan rộng (do có bao nhiêu hình ảnh được sử dụng trong một môi trường điển hình), phương pháp này thường dẫn đến tình trạng bảo mật *tồi tệ hơn* vì các bản cập nhật được thực hiện không thường xuyên (nếu có) do có thêm công việc liên quan.

Khuyến nghị của chúng tôi trong lĩnh vực này thường là hợp tác với các nhóm bảo mật và xác định những yêu cầu cụ thể mà hình ảnh vàng đang đáp ứng. Thông thường một số điều sau đây sẽ được áp dụng:

- Đảm bảo các tác nhân/phần mềm cụ thể được cài đặt
- Đảm bảo không có thư viện dễ bị tấn công nào
- Đảm bảo tài khoản người dùng có quyền chính xác

Bằng cách hiểu lý do đằng sau các hạn chế, thay vào đó, chúng tôi có thể hệ thống hóa các yêu cầu này thành công cụ sẽ được đưa vào quy trình và từ chối và/hoặc cảnh báo về các hình ảnh không tuân thủ cũng như duy trì trạng thái bảo mật mong muốn, trong khi vẫn cho phép rộng rãi các nhóm sử dụng lại hình ảnh (và công việc đã tạo ra chúng) từ cộng đồng thượng nguồn.  Chúng ta sẽ xem xét sâu hơn về một quy trình làm việc mẫu trong “Đăng ký hình ảnh” trên trang 434.

Một trong những lý do thuyết phục hơn để chỉ định một hệ điều hành cơ sở là để đảm bảo rằng kiến thức vận hành tồn tại trong tổ chức nếu cần khắc phục sự cố.  Tuy nhiên, khi đào sâu hơn một chút, điều này không hữu ích như bạn tưởng. Rất hiếm khi nên như vậy cần `exec` vào các vùng chứa để khắc phục sự cố cụ thể và thậm chí khi đó, sự khác biệt giữa các hệ điều hành dựa trên Linux là khá nhỏ đối với các loại hỗ trợ được yêu cầu.  Ngoài ra, ngày càng có nhiều ứng dụng được đóng gói dưới dạng hình ảnh siêu nhẹ hoặc hình ảnh không phân phối để giảm chi phí bên trong vùng chứa.

Nên tránh cố gắng cấu trúc lại tất cả *hình ảnh ngược dòng*/nhà cung cấp trên (các) cơ sở của riêng bạn vì những lý do được mô tả trong phần này.  Tuy nhiên, chúng tôi không khẳng định rằng việc duy trì một bộ hình ảnh cơ sở được tuyển chọn nội bộ là một ý tưởng tồi. Đây có thể là những điều tuyệt vời để sử dụng làm nền tảng cho các ứng dụng của riêng bạn và chúng ta sẽ nói về một số điều cần cân nhắc khi xây dựng các cơ sở nội bộ này trong phần tiếp theo.

### Chọn Hình ảnh Cơ bản

Hình ảnh cơ sở của vùng chứa xác định các lớp dưới cùng mà trên đó hình ảnh vùng chứa của ứng dụng sẽ được xây dựng. Hình ảnh cơ sở rất quan trọng vì nó thường chứa các thư viện và công cụ hệ điều hành sẽ là một phần của hình ảnh vùng chứa ứng dụng của bạn.  Nếu bạn không lưu tâm khi chọn hình ảnh cơ sở, nó có thể là nguồn gốc của các thư viện và công cụ không cần thiết, không chỉ làm phồng hình ảnh vùng chứa của bạn mà còn có thể trở thành lỗ hổng bảo mật.

Tùy thuộc vào mức độ trưởng thành và tình hình bảo mật của tổ chức bạn, bạn có thể không có lựa chọn nào khi nói đến hình ảnh cơ sở. Chúng tôi đã làm việc với nhiều tổ chức có đội ngũ chuyên trách chịu trách nhiệm quản lý và duy trì một bộ hình ảnh cơ sở đã được phê duyệt phải được sử dụng trong toàn tổ chức. Như đã nói, nếu bạn có quyền lựa chọn hoặc bạn là thành viên của nhóm đang kiểm tra hình ảnh cơ sở, hãy xem xét các nguyên tắc sau khi đánh giá hình ảnh cơ sở:

- Đảm bảo hình ảnh được xuất bản bởi một nhà cung cấp có uy tín. Bạn không muốn sử dụng hình ảnh cơ sở từ người dùng DockerHub ngẫu nhiên.  Suy cho cùng, những hình ảnh này sẽ là nền tảng cho hầu hết, nếu không phải tất cả, các ứng dụng của bạn.
- Hiểu chu kỳ cập nhật và thích hình ảnh được cập nhật liên tục. Như đã đề cập trước đó, hình ảnh cơ sở thường chứa các thư viện và công cụ phải được vá bất cứ khi nào phát hiện ra lỗ hổng mới.
- Ưu tiên những hình ảnh có quy trình hoặc thông số xây dựng nguồn mở. Đây thường là một Dockerfile mà bạn có thể kiểm tra để hiểu cách xây dựng hình ảnh.
- Tránh những hình ảnh có các công cụ hoặc thư viện không cần thiết. Ưu tiên những hình ảnh tối thiểu mang lại dấu chân nhỏ mà nhà phát triển của bạn có thể xây dựng khi cần thiết. Trong hầu hết trường hợp, nếu bạn đang xây dựng hình ảnh của riêng mình, chúng tôi nhận thấy đây là một lựa chọn vững chắc vì cả hai đều thể hiện các nguyên tắc trước đó. Hình ảnh vết xước hoàn toàn không chứa gì, do đó, với một vết xước nhị phân tĩnh đơn giản hơn có thể là hình ảnh mỏng nhất có thể. Tuy nhiên, bạn có thể gặp phải sự cố nếu cần chứng chỉ CA gốc

**Building Container Images** **|** **429** hoặc một số tài sản khác. Những điều này có thể được sao chép vào nhưng là điều cần phải suy nghĩ. Cơ sở không phân phối là những gì chúng tôi khuyên dùng trong hầu hết các trường hợp vì chúng chứa một số người dùng hợp lý được tạo trước (`nonroot`, `nobody`, v.v.) và một tập hợp các thư viện bắt buộc tối thiểu khác nhau tùy thuộc vào hương vị của hình ảnh cơ sở được chọn.  Distroless có một số biến thể cơ sở dành riêng cho từng ngôn ngữ để bạn lựa chọn. Trong một số phần tiếp theo, chúng ta sẽ tiếp tục nói về các mẫu thực hành tốt nhất, bắt đầu với tầm quan trọng của việc chỉ định người dùng thích hợp để ứng dụng của bạn chạy.

## Runtime User

Do mô hình cách ly vùng chứa (chủ yếu là thực tế là các vùng chứa chia sẻ nhân Linux cơ bản), nên người dùng thời gian chạy của vùng chứa có những ý nghĩa quan trọng mà một số nhà phát triển không nghĩ tới. Trong hầu hết các trường hợp, khi người dùng thời gian chạy của vùng chứa không được chỉ định, quy trình sẽ chạy với tư cách là người dùng root. Đây là vấn đề vì nó làm tăng bề mặt tấn công của vùng chứa.  Ví dụ: nếu kẻ tấn công xâm phạm ứng dụng và thoát khỏi vùng chứa, chúng có thể giành được quyền truy cập root trên máy chủ cơ bản.

Khi xây dựng hình ảnh vùng chứa, điều quan trọng là bạn phải xem xét người dùng thời gian chạy của vùng chứa. Ứng dụng có cần chạy bằng root không? Ứng dụng có phụ thuộc vào nội dung của  */etc/passwd* không?  Bạn có cần thêm người dùng không phải root vào hình ảnh vùng chứa không? Khi bạn trả lời những câu hỏi này, hãy đảm bảo rằng bạn chỉ định người dùng thời gian chạy trong cấu hình của hình ảnh vùng chứa. Nếu bạn đang sử dụng Dockerfile để xây dựng hình ảnh của mình, bạn có thể sử dụng lệnh `USER` để chỉ định người dùng thời gian chạy, như trong ví dụ sau, chạy tệp nhị phân `my-app` với ID người dùng và nhóm `nonroot` (được định cấu hình theo mặc định như một phần của bộ hình ảnh không phân phối):

```
FROM gcr.io/distroless/base
USER nonroot:nonroot
COPY ./my-app /my-app
CMD ["./my-app", "serve"]
```

Mặc dù bạn có thể chỉ định người dùng thời gian chạy trong bảng kê khai triển khai Kubernetes của mình, việc xác định nó như một phần của đặc tả hình ảnh vùng chứa rất có giá trị vì nó dẫn đến hình ảnh vùng chứa tự ghi lại. Nó cũng đảm bảo rằng các nhà phát triển sử dụng cùng một ID người dùng và nhóm khi họ làm việc với vùng chứa trong môi trường cục bộ hoặc môi trường phát triển của họ.

### Ghim các phiên bản gói

Nếu ứng dụng của bạn tận dụng các gói bên ngoài, rất có thể bạn sẽ cài đặt chúng bằng trình quản lý gói như `apt`, `yum` hoặc `apk`. Khi bạn tạo hình ảnh vùng chứa, điều quan trọng là bạn phải ghim hoặc chỉ định phiên bản của các gói này. Ví dụ: ví dụ sau đây cho thấy một ứng dụng phụ thuộc vào imagemagick.  `apk` hướng dẫn trong Dockerfile ghim imagemagick vào phiên bản tương thích với ứng dụng:

```
FROM alpine:3.12
<...snip...>
RUN ["apk", "add", "imagemagick=7.0.10.25-r0"]
<...snip...>
```

Nếu bạn không chỉ định các phiên bản gói, bạn có nguy cơ nhận được các gói khác nhau có thể làm hỏng ứng dụng của bạn. Do đó, hãy luôn chỉ định phiên bản của gói bạn cài đặt trong hình ảnh vùng chứa của mình.  Bằng cách đó, bạn đảm bảo rằng các bản dựng hình ảnh vùng chứa của bạn có thể lặp lại và tạo ra hình ảnh vùng chứa với các phiên bản gói tương thích.

**Xây dựng so với hình ảnh thời gian chạy** Ngoài việc đóng gói ứng dụng để triển khai, nhóm phát triển cũng có thể tận dụng các thùng chứa để xây dựng ứng dụng của mình. Ví dụ: các vùng chứa có thể cung cấp một môi trường xây dựng được xác định rõ ràng, có thể được mã hóa thành Dockerfile. Điều này rất hữu ích vì các nhà phát triển không bắt buộc phải cài đặt công cụ xây dựng trong hệ thống của họ.  Quan trọng hơn, các container có thể cung cấp môi trường xây dựng được tiêu chuẩn hóa cho toàn bộ nhóm phát triển và hệ thống tích hợp liên tục (CI) của họ. Mặc dù việc sử dụng vùng chứa để xây dựng ứng dụng có thể hữu ích nhưng điều quan trọng là phải phân biệt giữa hình ảnh vùng chứa bản dựng và hình ảnh thời gian chạy.  Hình ảnh bản dựng chứa tất cả các công cụ và thư viện cần thiết để biên dịch ứng dụng, trong khi hình ảnh thời gian chạy chứa ứng dụng sẽ được triển khai. Ví dụ: trong một ứng dụng Java, chúng ta có thể có một hình ảnh bản dựng chứa JDK, Gradle/Maven cũng như tất cả công cụ biên dịch và thử nghiệm của chúng ta. Sau đó, hình ảnh thời gian chạy của chúng tôi chỉ có thể chứa thời gian chạy Java và ứng dụng của chúng tôi. Vì ứng dụng thường không cần công cụ xây dựng trong thời gian chạy nên hình ảnh thời gian chạy không được chứa các công cụ này.  Điều này dẫn đến hình ảnh vùng chứa gọn hơn, phân phối nhanh hơn và có bề mặt tấn công chặt chẽ hơn.  Nếu bạn đang sử dụng docker để xây dựng hình ảnh, bạn có thể tận dụng tính năng xây dựng nhiều tầng của nó để tách bản dựng khỏi hình ảnh thời gian chạy.  Đoạn mã sau hiển thị Dockerfile cho ứng dụng Go. Giai đoạn xây dựng sử dụng hình ảnh `golang`, bao gồm chuỗi công cụ Go, trong khi giai đoạn thời gian chạy sử dụng hình ảnh cơ sở đầu và không chứa gì khác ngoài tệp nhị phân của ứng dụng:

```
# Build stage
FROM golang:1.12.7 as build
```

```
WORKDIR /my-app
```

```
COPY go.mod .
RUN go mod download
```

**Building Container Images** **|** **431**

```
COPY main.go .
ENV CGO_ENABLED=0
RUN go build -o my-app
```

```
# Deploy stage
FROM gcr.io/distroless/base
USER nonroot:nonroot
COPY --from=build --chown=nonroot:nonroot /my-app/my-app /my-app
CMD ["/my-app"]
```

Hình ảnh `golang` chính chứa tất cả các công cụ xây dựng Go, không bắt buộc khi chạy.

Trước tiên, chúng tôi sao chép tệp *go.mod* và tải xuống để có thể lưu vào bộ nhớ đệm bước này nếu mã thay đổi nhưng phần phụ thuộc thì không.

Chúng ta có thể sử dụng `distroless` làm hình ảnh thời gian chạy để tận dụng cơ sở tối thiểu nhưng không có sự phụ thuộc bổ sung không cần thiết.

Chúng tôi muốn chạy ứng dụng của mình với tư cách là người dùng không phải root nếu có thể.

Chỉ có tệp đã biên dịch (*my-app*) đang được sao chép từ giai đoạn xây dựng sang giai đoạn triển khai.

Các container chạy một tiến trình duy nhất và thường không có hệ thống giám sát hoặc init. Vì lý do này, bạn cần đảm bảo rằng các tín hiệu được xử lý chính xác và các quy trình mồ côi được cấp lại và thu thập chính xác.  Có một số tập lệnh init tối thiểu có khả năng đáp ứng các yêu cầu này và hoạt động như một đoạn khởi động cho phiên bản ứng dụng của bạn.

## Cloud Native Buildpacks

Một phương pháp bổ sung để xây dựng hình ảnh vùng chứa bao gồm công cụ phân tích mã nguồn của ứng dụng và tự động tạo hình ảnh vùng chứa.  Tương tự như các công cụ xây dựng dành riêng cho ứng dụng, cách tiếp cận này đơn giản hóa đáng kể trải nghiệm của nhà phát triển vì nhà phát triển không phải tạo và duy trì Dockerfiles. Gói xây dựng trên nền tảng đám mây là cách triển khai cách tiếp cận như vậy và quy trình cấp cao được hiển thị trong Hình 15-1.

![Hình](/img/p455-112.jpg)

*Hình 15-1. Luồng xây dựng gói.*

Cloud Native Buildpacks (CNB) là một triển khai Build-pack tập trung vào vùng chứa, một công nghệ mà Heroku và Cloud Foundry đã sử dụng trong nhiều năm để đóng gói ứng dụng cho các nền tảng đó.  Trong trường hợp của CNB, nó đóng gói các ứng dụng vào các image container OCI, sẵn sàng chạy trên Kubernetes. Để xây dựng hình ảnh, CNB phân tích mã nguồn ứng dụng và thực thi các gói xây dựng tương ứng.  Ví dụ: gói xây dựng Go được thực thi nếu có tệp Go trong mã nguồn của bạn. Tương tự, gói xây dựng Maven (Java) được thực thi nếu CNB tìm thấy tệp *pom.xml*.  Tất cả điều này diễn ra ngầm và các nhà phát triển có thể bắt đầu quá trình này bằng cách sử dụng công cụ CLI có tên `pack`.  Điều tuyệt vời của phương pháp này là các gói xây dựng có phạm vi chặt chẽ, cho phép xây dựng hình ảnh chất lượng cao tuân theo các phương pháp hay nhất.

Ngoài việc cải thiện trải nghiệm của nhà phát triển và hạ thấp rào cản đối với việc áp dụng nền tảng, các nhóm nền tảng có thể tận dụng các gói xây dựng tùy chỉnh để thực thi chính sách, đảm bảo tuân thủ và chuẩn hóa hình ảnh vùng chứa chạy trong nền tảng của họ. Nhìn chung, việc cung cấp giải pháp xây dựng hình ảnh vùng chứa từ mã nguồn có thể là một nỗ lực xứng đáng.  Hơn nữa, chúng tôi thấy rằng giá trị của giải pháp như vậy tăng theo quy mô của tổ chức. Cuối cùng, các nhóm phát triển muốn tập trung vào việc xây dựng giá trị trong ứng dụng chứ không phải cách chứa nó.

**Building Container Images** **|** **433**

## Đăng ký hình ảnh

Nếu bạn đã sử dụng vùng chứa thì có thể bạn sẽ có sổ đăng ký mà bạn thích.  Đó là một trong những yêu cầu cốt lõi khi sử dụng Docker và Kubernetes vì chúng ta cần một nơi nào đó để lưu trữ image mà chúng ta xây dựng trên một máy và muốn chạy trên nhiều máy khác (độc lập hoặc trong một cụm).  Giống như trường hợp của hình ảnh, OCI cũng xác định thông số kỹ thuật tiêu chuẩn cho các hoạt động đăng ký (để đảm bảo khả năng tương tác) và có sẵn nhiều giải pháp nguồn mở và độc quyền, hầu hết đều có chung một bộ tính năng cốt lõi.  Hầu hết các cơ quan đăng ký hình ảnh đều bao gồm ba thành phần chính: máy chủ (đối với giao diện người dùng và logic API), cửa hàng blob (đối với chính hình ảnh) và cơ sở dữ liệu (đối với siêu dữ liệu người dùng và hình ảnh). Thông thường, phần phụ trợ lưu trữ có thể cấu hình được và điều này có thể ảnh hưởng đến cách bạn thiết kế kiến trúc sổ đăng ký của mình. Chúng ta sẽ nói nhiều hơn về điều này trong một phút nữa.

Trong phần này, chúng ta sẽ xem xét một số tính năng quan trọng nhất do cơ quan đăng ký cung cấp và một số mẫu để tích hợp chúng vào quy trình của bạn. Chúng tôi sẽ không xem xét sâu về bất kỳ triển khai đăng ký *cụ thể* nào vì chức năng nhìn chung là tương tự nhau;  tuy nhiên, có những tình huống mà bạn có thể muốn nghiêng về một hướng nhất định dựa trên thiết lập hoặc yêu cầu hiện có của mình.

Nếu bạn đang tận dụng một cửa hàng tạo tác như Artifactory hoặc Nexus, bạn có thể muốn tận dụng khả năng lưu trữ hình ảnh của họ để dễ quản lý.  Tương tự, nếu môi trường của bạn chủ yếu dựa trên đám mây thì có thể sẽ có lợi ích về chi phí khi sử dụng các cơ quan đăng ký của nhà cung cấp đám mây như AWS Elastic Container Đăng ký (ECR), Google Container Đăng ký (GCR) hoặc Azure Container Đăng ký (ACR). Một yếu tố quan trọng khác cần xem xét khi chọn sổ đăng ký là cấu trúc liên kết, kiến trúc và các miền lỗi của môi trường và cụm của bạn. Bạn có thể chọn đặt các đăng ký trong từng miền bị lỗi để đảm bảo tính sẵn sàng cao. Khi thực hiện việc này, bạn sẽ cần phải quyết định xem bạn muốn có một cửa hàng blob tập trung hay bạn muốn các cửa hàng blob ở từng khu vực và thiết lập sao chép hình ảnh giữa các cơ quan đăng ký.  Sao chép là một tính năng của hầu hết các cơ quan đăng ký cho phép bạn đẩy một hình ảnh vào một trong các tập hợp các cơ quan đăng ký và để hình ảnh đó tự động được đẩy sang các cơ quan đăng ký khác trong tập hợp. Ngay cả khi điều này không được hỗ trợ trực tiếp trong sổ đăng ký bạn chọn, việc thiết lập bản sao cơ bản bằng cách sử dụng công cụ quy trình (ví dụ: Jenkins) và webhooks kích hoạt mỗi lần đẩy hình ảnh là khá đơn giản.

Quyết định giữa một và nhiều cơ quan đăng ký cũng bị ảnh hưởng bởi lượng thông lượng bạn cần hỗ trợ. Trong các tổ chức có hàng nghìn nhà phát triển kích hoạt việc xây dựng mã và hình ảnh trên mỗi lần cam kết mã, số lượng hoạt động đồng thời (kéo và đẩy) có thể rất đáng kể. Do đó, điều quan trọng là phải hiểu rằng sổ đăng ký hình ảnh, mặc dù chỉ đóng một vai trò hạn chế trong quy trình, nhưng lại nằm trong lộ trình quan trọng không chỉ đối với việc triển khai sản xuất mà còn đối với các hoạt động phát triển.  Nó là một cốt lõi thành phần phải được giám sát và bảo trì giống như các thành phần quan trọng khác để đạt được mức độ sẵn sàng dịch vụ cao.

Nhiều cơ quan đăng ký được xây dựng với mục đích dễ dàng chạy *bên trong* một cụm hoặc môi trường được chứa.  Cách tiếp cận này (chúng tôi sẽ đề cập lại trong phần “Giao hàng liên tục” ở trang 439) có nhiều ưu điểm. Về cơ bản, chúng tôi có thể tận dụng tất cả các nguyên tắc và quy ước bên trong Kubernetes để duy trì hoạt động của các dịch vụ, có thể khám phá và dễ dàng cấu hình. Nhược điểm rõ ràng ở đây là hiện nay chúng ta phải phụ thuộc vào một dịch vụ *bên trong* cụm để cung cấp hình ảnh nhằm khởi động các dịch vụ mới bên trong cụm đó. Thông thường hơn là thấy các sổ đăng ký chạy trên cụm dịch vụ dùng chung và có hệ thống chuyển đổi dự phòng sang cụm sao lưu để đảm bảo rằng *một số* phiên bản của sổ đăng ký sẽ luôn có thể đáp ứng các yêu cầu dịch vụ.

Chúng tôi cũng thường thấy các cơ quan đăng ký chạy *bên ngoài* Kubernetes và được coi như một thành phần *bootstrap* độc lập được yêu cầu bởi tất cả các cụm. Đây thường là trường hợp một tổ chức đã sử dụng phiên bản hiện có của Artifactory hoặc sổ đăng ký khác và sử dụng lại nó để lưu trữ hình ảnh. Việc sử dụng cơ quan đăng ký đám mây cũng là một mô hình phổ biến ở đây, mặc dù bạn cũng cần lưu ý đến sự đảm bảo về tính khả dụng của chúng (khi áp dụng các câu hỏi về cấu trúc liên kết tương tự) và khả năng có thêm độ trễ. Trong các phần phụ sau, chúng ta sẽ xem xét một số mối quan tâm phổ biến nhất khi chọn và làm việc với sổ đăng ký. Những mối lo ngại này đều liên quan đến bảo mật vì việc bảo mật chuỗi cung ứng phần mềm của chúng tôi xoay quanh các tạo phẩm (hình ảnh) được triển khai của chúng tôi. Trước tiên, chúng ta sẽ xem xét việc quét lỗ hổng và cách đảm bảo rằng hình ảnh của chúng ta không chứa các lỗi bảo mật đã biết. Sau đó, chúng tôi sẽ mô tả quy trình cách ly thường được sử dụng có thể có hiệu quả trong việc đưa hình ảnh bên ngoài/nhà cung cấp vào môi trường của chúng tôi. Cuối cùng, chúng ta sẽ thảo luận về độ tin cậy và chữ ký của hình ảnh. Đây là lĩnh vực được nhiều tổ chức quan tâm nhưng các công cụ và phương pháp tiếp cận ngược dòng vẫn đang phát triển.

## Quét lỗ hổng

Quét hình ảnh để tìm các lỗ hổng đã biết là khả năng chính của hầu hết các cơ quan đăng ký hình ảnh.  Thông thường, quá trình quét cùng với cơ sở dữ liệu về các lỗ hổng và mức độ phơi nhiễm phổ biến (CVE) được ủy quyền cho thành phần bên thứ ba.  Clair là một lựa chọn nguồn mở phổ biến và trong nhiều trường hợp có thể cắm được nếu bạn có yêu cầu cụ thể.

Mỗi tổ chức sẽ có những yêu cầu riêng về những gì cấu thành rủi ro có thể chấp nhận được khi xem xét điểm CVE. Cơ quan đăng ký thường hiển thị các biện pháp kiểm soát cho phép bạn vô hiệu hóa tính năng kéo hình ảnh có chứa CVE vượt quá ngưỡng điểm đã xác định. Ngoài ra, khả năng thêm CVE vào danh sách cho phép có thể hữu ích để bỏ qua các vấn đề được gắn cờ nhưng không liên quan đến môi trường của bạn hoặc đối với những CVE được coi là rủi ro có thể chấp nhận được và/hoặc không có bản sửa lỗi nào được phát hành và có sẵn.

**Image Registries** **|** **435**

Việc quét tĩnh tại thời điểm kéo ban đầu này có thể hữu ích khi bắt đầu, nhưng điều gì sẽ xảy ra nếu các lỗ hổng được phát hiện theo thời gian trong các hình ảnh mà chúng ta đang sử dụng trong môi trường?  Quá trình quét có thể được lên lịch để phát hiện những thay đổi này, nhưng sau đó chúng ta cần có kế hoạch cập nhật và thay thế hình ảnh.  Việc tự động khắc phục (vá) và đưa ra các hình ảnh cập nhật có thể rất hấp dẫn và có những giải pháp sẽ luôn cố gắng giữ cho hình ảnh luôn được cập nhật.  Tuy nhiên, điều này có thể có vấn đề vì các bản cập nhật hình ảnh có thể gây ra những thay đổi có thể không tương thích và/hoặc làm hỏng ứng dụng đang chạy.  Các hệ thống cập nhật hình ảnh tự động này cũng có thể hoạt động bên ngoài quy trình thay đổi triển khai được chỉ định của bạn và có thể khó kiểm tra trong môi trường.  Ngay cả việc chặn kéo hình ảnh (được mô tả trước đây) cũng có thể gây ra sự cố.  Nếu hình ảnh của ứng dụng cốt lõi có CVE mới được phát hiện và việc kéo đột nhiên bị cấm, điều này có thể gây ra vấn đề về tính khả dụng trong ứng dụng nếu những khối lượng công việc đó được lên lịch cho các nút mới và hình ảnh không có sẵn để kéo. Như chúng tôi đã thảo luận nhiều lần trong cuốn sách này, bạn bắt buộc phải hiểu những cân nhắc mà bạn gặp phải khi triển khai từng giải pháp (trong trường hợp này là bảo mật và tính khả dụng) và đưa ra các quyết định sáng suốt, được ghi chép đầy đủ. Một mô hình phổ biến hơn so với biện pháp khắc phục tự động được mô tả ngắn gọn là cảnh báo và/hoặc giám sát quá trình quét lỗ hổng hình ảnh và báo cáo chúng cho các nhóm vận hành và bảo mật.  Việc triển khai cảnh báo này có thể khác nhau tùy thuộc vào khả năng mà cơ quan đăng ký bạn chọn cung cấp.  Một số cơ quan đăng ký có thể được định cấu hình để kích hoạt lệnh gọi webhook khi hoàn thành quá trình quét với tải trọng bao gồm thông tin chi tiết về hình ảnh dễ bị tấn công và CVE được phát hiện.  Những người khác có thể hiển thị một tập hợp số liệu có thể quét được với các chi tiết hình ảnh và CVE có thể được cảnh báo khi sử dụng công cụ tiêu chuẩn (xem Chương 9 để biết thêm chi tiết về số liệu và công cụ cảnh báo). Mặc dù phương pháp này yêu cầu can thiệp thủ công nhiều hơn nhưng nó cho phép hiển thị tốt trạng thái bảo mật của hình ảnh trong môi trường của bạn đồng thời mang lại nhiều quyền kiểm soát hơn về cách thức và thời điểm chúng được vá.

Sau khi chúng tôi có thông tin CVE cho một hình ảnh, chúng tôi có thể đưa ra quyết định về việc có nên vá hình ảnh đó hay không (và khi nào) dựa trên tác động của lỗ hổng bảo mật. Nếu cần vá và cập nhật hình ảnh, chúng tôi có thể kích hoạt cập nhật, thử nghiệm và triển khai thông qua quy trình triển khai thường xuyên của mình. Điều này đảm bảo rằng chúng tôi có đầy đủ tính minh bạch và khả năng kiểm toán cũng như những thay đổi đó đều phải trải qua các quy trình thông thường của chúng tôi.  Chúng ta sẽ thảo luận về CI/CD và các mô hình triển khai chi tiết hơn ở phần sau của chương này. Mặc dù việc quét lỗ hổng hình ảnh tĩnh được đề cập trong tiểu mục này là một phần được triển khai phổ biến trong chuỗi cung ứng phần mềm của tổ chức nhưng nó chỉ là một lớp trong chiến lược *phòng thủ chuyên sâu* đối với bảo mật vùng chứa. Hình ảnh có thể tải xuống nội dung độc hại sau khi triển khai hoặc các ứng dụng trong vùng chứa có thể bị xâm phạm/chiếm quyền điều khiển trong thời gian chạy. Do đó, điều cần thiết là phải triển khai một số kiểu quét trong thời gian chạy. Ở dạng đơn giản hơn, điều này có thể ở dạng quét hệ thống tệp định kỳ trên các vùng chứa đang chạy để đảm bảo rằng không có tệp nhị phân và/hoặc tệp nào dễ bị tấn công.

thư viện được giới thiệu sau khi triển khai.  Tuy nhiên, để bảo vệ mạnh mẽ hơn, cần hạn chế *hành động* và *hành vi* mà vùng chứa có khả năng thực hiện. Điều này giúp loại bỏ trò chơi đập chuột không thể tránh khỏi có thể xảy ra khi CVE được phát hiện và vá lỗi, thay vào đó tập trung vào các khả năng mà một ứng dụng được đóng gói nên có. Quét trong thời gian chạy là một chủ đề lớn hơn mà chúng tôi không có đủ chỗ để đề cập đầy đủ ở đây, nhưng bạn nên xem xét các công cụ như Falco và bộ Aqua Security.

## Quy trình cách ly

Như đã đề cập, hầu hết các cơ quan đăng ký đều cung cấp cơ chế quét hình ảnh để tìm các lỗ hổng đã biết và hạn chế việc kéo hình ảnh. Tuy nhiên, có thể có những yêu cầu bổ sung mà hình ảnh phải đáp ứng trước khi có thể sử dụng. Chúng tôi cũng đã gặp phải tình huống trong đó các nhà phát triển không thể trực tiếp lấy hình ảnh từ Internet công cộng và phải sử dụng cơ quan đăng ký nội bộ.  Cả hai trường hợp sử dụng này đều có thể được giải quyết bằng cách sử dụng thiết lập đa đăng ký với quy trình xử lý công việc cách ly được mô tả tiếp theo. Đầu tiên, chúng tôi có thể cung cấp cho các nhà phát triển một cổng thông tin tự phục vụ để yêu cầu hình ảnh.  Những thứ như ServiceNow hoặc công việc của Jenkins hoạt động tốt ở đây và chúng tôi đã thấy điều này nhiều lần.  Chatbots cũng có thể cung cấp sự tích hợp liền mạch hơn cho các nhà phát triển và đang trở nên phổ biến. Khi một hình ảnh được yêu cầu, nó sẽ tự động được kéo đến cơ quan đăng ký *cách ly* nơi có thể chạy kiểm tra trên hình ảnh và quy trình có thể quay vòng các môi trường để kéo và xác minh hình ảnh đáp ứng các tiêu chí cụ thể. Sau khi vượt qua quá trình kiểm tra, hình ảnh có thể được ký (đây là tùy chọn, xem “Ký tên hình ảnh” trên trang 438 để biết thêm thông tin) và được đẩy đến cơ quan đăng ký đã được phê duyệt.  Nhà phát triển cũng có thể được thông báo (thông qua chatbot hoặc phiếu/công việc được cập nhật, v.v.) rằng hình ảnh đã được phê duyệt (hoặc bị từ chối và lý do). Toàn bộ dòng chảy có thể được nhìn thấy trong Hình 15-2.

![Hình](/img/p459-113.jpg)

*Hình 15-2. Luồng cách ly.*

**Image Registries** **|** **437**

Luồng này có thể được kết hợp với bộ điều khiển tiếp nhận để đảm bảo rằng chỉ những hình ảnh được ký hoặc những hình ảnh đến từ một sổ đăng ký cụ thể mới được phép chạy trên một cụm.

**Ký tên bằng hình ảnh** Vấn đề bảo mật chuỗi cung ứng đang trở nên phổ biến hơn khi các ứng dụng ngày càng phụ thuộc vào số lượng phụ thuộc bên ngoài, có thể là các thư viện mã hoặc hình ảnh vùng chứa.

Một trong những tính năng bảo mật thường được nhắc đến khi bàn về hình ảnh đó là khái niệm ký tên. Rất đơn giản, khái niệm về việc ký tên là nhà xuất bản hình ảnh có thể ký bằng mật mã vào một hình ảnh bằng cách tạo ra một hàm băm của hình ảnh và liên kết danh tính của họ với nó trước khi đẩy nó vào cơ quan đăng ký. Sau đó, người dùng có thể xác minh tính xác thực của hình ảnh bằng cách xác thực hàm băm đã ký dựa trên khóa chung của nhà xuất bản. Quy trình công việc này hấp dẫn vì nó có nghĩa là chúng tôi có thể tạo một hình ảnh khi bắt đầu chuỗi cung ứng phần mềm của mình và ký nó sau mỗi giai đoạn của quy trình. Có lẽ chúng ta có thể ký nó sau khi quá trình thử nghiệm hoàn tất và một lần nữa sau khi nó được nhóm quản lý phát hành phê duyệt để triển khai.  Sau đó, tại thời điểm triển khai, chúng tôi có thể chuyển việc triển khai hình ảnh vào sản xuất dựa trên việc liệu nó đã được ký bởi các bên khác nhau mà chúng tôi chỉ định hay chưa. Chúng tôi không chỉ đảm bảo rằng nó đã vượt qua những phê duyệt đó mà còn đảm bảo rằng đó chính xác là hình ảnh hiện đang được quảng cáo lên môi trường sản xuất. Luồng cấp cao này được thể hiện trong Hình 15-3.

![Hình](/img/p460-114.jpg)

*Hình 15-3. Luồng ký kết.*

Dự án chính trong lĩnh vực này là Notary, ban đầu được phát triển bởi Docker và được xây dựng dựa trên The Update Framework (TUF), một hệ thống được thiết kế để tạo điều kiện thuận lợi cho việc phân phối an toàn các bản cập nhật phần mềm.

Bất chấp những lợi ích của nó, chúng tôi chưa nhận thấy ký hiệu bằng hình ảnh được áp dụng nhiều trong lĩnh vực này vì một số lý do. Đầu tiên, Notary có một số thành phần bao gồm một máy chủ và nhiều cơ sở dữ liệu.  Đây là những thành phần bổ sung cần được cài đặt, cấu hình và bảo trì. Không chỉ vậy, mà bởi khả năng ký và xác minh image thường nằm trong lộ trình quan trọng cho việc triển khai phần mềm, hệ thống Notary phải được cấu hình để có tính sẵn sàng và khả năng phục hồi cao.

Thứ hai, Công chứng viên yêu cầu mỗi hình ảnh phải được xác định bằng Tên duy nhất toàn cầu (GUN), bao gồm URL đăng ký như một phần của tên.  Điều này khiến việc ký kết trở nên rắc rối hơn nếu bạn có nhiều sổ đăng ký (ví dụ: bộ đệm, vị trí biên) vì chữ ký được gắn với sổ đăng ký và không thể di chuyển/sao chép.

Cuối cùng, Notary và TUF yêu cầu sử dụng các bộ cặp khóa khác nhau trong suốt quá trình ký.  Mỗi khóa có các yêu cầu bảo mật khác nhau và có thể khó xoay vòng trong trường hợp vi phạm bảo mật. Mặc dù nó cung cấp một giải pháp được thiết kế tốt về mặt học thuật, nhưng việc triển khai Notary/TUF hiện tại đặt ra rào cản gia nhập quá cao đối với nhiều tổ chức vốn chỉ mới làm quen với một số công nghệ cơ bản mà họ đang sử dụng.  Vì vậy, nhiều người chưa sẵn sàng đánh đổi sự tiện lợi và kiến thức hơn để lấy những lợi ích bảo mật bổ sung mà quy trình ký kết mang lại.

Tại thời điểm viết bài, chúng tôi đang nỗ lực phát triển và phát hành phiên bản thứ hai của Công chứng viên. Phiên bản cập nhật này sẽ cải thiện trải nghiệm người dùng bằng cách giải quyết nhiều vấn đề vừa được thảo luận, như giảm độ phức tạp của việc quản lý khóa và loại bỏ ràng buộc rằng chữ ký không thể chuyển được bằng cách gói chúng cùng với hình ảnh OCI.

Hiện đã có một số dự án triển khai webhook tuyển sinh nhằm kiểm tra hình ảnh để đảm bảo chúng đã được ký trước khi cho phép chạy trong cụm Kubernetes.  Sau khi các vấn đề được giải quyết, chúng tôi dự đoán việc ký kết sẽ trở thành một thuộc tính được triển khai thường xuyên hơn trong chuỗi cung ứng phần mềm và các webhook tiếp nhận ký kết này sẽ còn phát triển hơn nữa.

## Giao hàng liên tục

Trong các phần trước, chúng ta đã thảo luận chi tiết về quá trình chuyển đổi mã nguồn thành hình ảnh vùng chứa. Chúng tôi cũng đã xem xét nơi lưu trữ hình ảnh cũng như các quyết định về kiến trúc và thủ tục mà chúng tôi cần đưa ra xung quanh việc lựa chọn và triển khai cơ quan đăng ký hình ảnh. Trong phần cuối cùng này, chúng ta sẽ chuyển sang kiểm tra toàn bộ quy trình liên kết các bước ban đầu này với việc triển khai hình ảnh thực tế tới nhiều cụm Kubernetes tiềm năng trên nhiều môi trường (thử nghiệm, dàn dựng, sản xuất). Chúng tôi sẽ đề cập đến cách tích hợp quy trình xây dựng vào quy trình tự động trước khi xem xét các quy trình bắt buộc, theo hướng đẩy mà nhiều người đã quen thuộc. Cuối cùng, chúng ta sẽ xem xét một số nguyên tắc và công cụ đang nổi lên trong lĩnh vực GitOps, một cách tiếp cận tương đối mới đối với việc triển khai tận dụng các kho lưu trữ kiểm soát phiên bản làm nguồn sự thật cho các nội dung cần được triển khai trong môi trường của chúng ta.

**Continuous Delivery** **|** **439**

Cần lưu ý rằng việc phân phối liên tục là một lĩnh vực rộng lớn và là chủ đề duy nhất của nhiều cuốn sách.  Trong phần này, chúng ta giả định một số kiến thức về nguyên tắc CD và sẽ tập trung vào cách triển khai các nguyên tắc đó trong Kubernetes và các công cụ liên quan.

### Tích hợp các bản dựng vào một đường dẫn

Đối với các giai đoạn thử nghiệm và phát triển cục bộ, nhà phát triển có thể xây dựng hình ảnh bằng Docker cục bộ. Tuy nhiên, bất kỳ điều gì ngoài các giai đoạn đầu đó và các tổ chức sẽ muốn các bản dựng được thực hiện như một phần của quy trình tự động được kích hoạt bằng cách đưa mã vào kho lưu trữ kiểm soát phiên bản trung tâm. Chúng ta sẽ nói ở phần sau của chương này về các mẫu nâng cao hơn xung quanh việc  *triển khai* hình ảnh thực tế vào một môi trường, nhưng trong phần này muốn tập trung hoàn toàn vào cách các giai đoạn xây dựng cũng có thể được chạy trong cụm bằng cách sử dụng công cụ tự động hóa quy trình gốc trên nền tảng đám mây. Chúng tôi thường muốn các bản dựng hình ảnh mới được kích hoạt bằng một cam kết mã. Một số công cụ đường ống sẽ thăm dò liên tục một tập hợp các kho lưu trữ được định cấu hình và kích hoạt chạy tác vụ khi phát hiện thấy các thay đổi. Trong các trường hợp khác, có thể kích hoạt một quy trình để bắt đầu bằng cách kích hoạt webhook từ hệ thống kiểm soát phiên bản. Chúng ta sẽ sử dụng một vài ví dụ từ Tekton, một công cụ quy trình nguồn mở phổ biến được thiết kế để chạy trên Kubernetes để minh họa một số khái niệm trong phần này. Tekton (và nhiều công cụ gốc Kubernetes khác) sử dụng CRD để mô tả các thành phần trong quy trình.  Trong đoạn mã sau, chúng ta có thể thấy một phiên bản (đã được chỉnh sửa nhiều) của CRD `Task` có thể được sử dụng lại trên nhiều quy trình. Tekton duy trì một danh mục các hành động phổ biến (chẳng hạn như sao chép kho lưu trữ git, như được hiển thị trong đoạn mã sau) có thể được sử dụng trong quy trình của riêng bạn:

```
apiVersion: tekton.dev/v1beta1
kind: Task
metadata:
  name: git-clone
spec:
  workspaces:
    - name: output
      description: "The git repo will be cloned onto the \
      volume backing this workspace"
  params:
    - name: url
      description: git url to clone
      type: string
    - name: revision
      description: git revision to checkout (branch, tag, sha, ref…)
      type: string
      default: master
    <...snip...>
  results:
    - name: commit
      description: The precise commit SHA that was fetched by this Task
```

```
  steps:
    - name: clone
      image: "gcr.io/tekton-releases/github.com/tektoncd/\
      pipeline/cmd/git-init:v0.12.1"
      script: |
        CHECKOUT_DIR="$(workspaces.output.path)/$(params.subdirectory)"
        <...snip...>
        /ko-app/git-init \
          -url "$(params.url)" \
          -revision "$(params.revision)" \
          -refspec "$(params.refspec)" \
          -path "$CHECKOUT_DIR" \
          -sslVerify="$(params.sslVerify)" \
          -submodules="$(params.submodules)" \
          -depth "$(params.depth)"
        cd "$CHECKOUT_DIR"
        RESULT_SHA="$(git rev-parse HEAD | tr -d '\n')"
        EXIT_CODE="$?"
        if [ "$EXIT_CODE" != 0 ]
        then
          exit $EXIT_CODE
        fi
        # Make sure we don't add a trailing newline to the result!
        echo -n "$RESULT_SHA" > $(results.commit.path)
```

Như đã đề cập trong các phần trước, có nhiều cách khác nhau để xây dựng hình ảnh OCI. Một số trong số này yêu cầu Dockerfile và một số thì không. Bạn cũng có thể cần thực hiện các hành động bổ sung như một phần của bản dựng.  Hầu hết tất cả các công cụ quy trình đều đưa ra khái niệm về các giai đoạn, các bước hoặc nhiệm vụ cho phép người dùng định cấu hình các phần chức năng riêng biệt có thể được xâu chuỗi lại với nhau. Đoạn mã sau đây hiển thị một định nghĩa `Task` mẫu sử dụng Cloud Native Buildpacks để tạo hình ảnh:

```
apiVersion: tekton.dev/v1beta1
kind: Task
metadata:
  name: buildpacks-phases
  labels:
    app.kubernetes.io/version: "0.1"
  annotations:
    tekton.dev/pipelines.minVersion: "0.12.1"
    tekton.dev/tags: image-build
    tekton.dev/displayName: "buildpacks-phases"
spec:
  params:
    - name: BUILDER_IMAGE
      description: "The image on which builds will run \
      (must include lifecycle and compatible buildpacks)."
    - name: PLATFORM_DIR
      description: The name of the platform directory.
      default: empty-dir
    - name: SOURCE_SUBPATH
      description: "A subpath within the `source` input \
```

**Continuous Delivery** **|** **441**

```
      where the source to build is located."
      default: ""
```

```
  resources:
    outputs:
      - name: image
        type: image
```

```
  workspaces:
    - name: source
```

```
  steps:
    <...snip...>
    - name: build
      image: $(params.BUILDER_IMAGE)
      imagePullPolicy: Always
      command: ["/cnb/lifecycle/builder"]
      args:
        - "-app=$(workspaces.source.path)/$(params.SOURCE_SUBPATH)"
        - "-layers=/layers"
        - "-group=/layers/group.toml"
        - "-plan=/layers/plan.toml"
      volumeMounts:
        - name: layers-dir
          mountPath: /layers
        - name: $(params.PLATFORM_DIR)
          mountPath: /platform
        - name: empty-dir
          mountPath: /tekton/home
    <...snip...>
```

Sau đó, chúng tôi có thể liên kết tác vụ này (và các tác vụ khác) với kho lưu trữ đầu vào của mình như một phần của `Pipeline` (không được hiển thị ở đây). Điều này liên quan đến việc ánh xạ không gian làm việc mà chúng tôi đã sao chép kho lưu trữ git của mình vào trước đó với không gian làm việc mà trình tạo gói xây dựng của chúng tôi sẽ sử dụng làm nguồn. Chúng tôi cũng có thể chỉ định rằng hình ảnh sẽ được đẩy vào sổ đăng ký khi kết thúc quá trình.

Tính linh hoạt của phương pháp này (các khối tác vụ có thể định cấu hình) có nghĩa là các quy trình trở thành công cụ rất mạnh mẽ để xác định quy trình xây dựng trên Kubernetes.  Chúng tôi có thể thêm các giai đoạn thử nghiệm và/hoặc linting vào bản dựng hoặc một số loại phân tích mã tĩnh. Chúng tôi cũng có thể dễ dàng thêm bước ký vào hình ảnh của mình (như được mô tả trong “Ký hiệu hình ảnh” trên trang 438) nếu muốn. Chúng tôi cũng có thể xác định các nhiệm vụ của riêng mình để chạy các công cụ xây dựng khác như Kaniko hoặc BuildKit (nếu không sử dụng gói xây dựng như trong ví dụ này).

### Triển khai dựa trên đẩy

Trong phần trước, chúng ta đã biết cách tự động hóa các bản dựng trong quy trình. Trong phần này, chúng ta sẽ xem cách mở rộng tính năng này để thực sự triển khai đến một cụm và một số mẫu mà bạn muốn triển khai để làm cho các loại quy trình phân phối tự động này trở nên dễ dàng hơn.

Do tính linh hoạt của cách tiếp cận dựa trên nhiệm vụ/bước mà chúng ta đã thấy trước đây (có trong hầu hết mọi công cụ), việc tạo một bước ở cuối quy trình để đọc thẻ của hình ảnh mới được tạo (và được đẩy) và cập nhật hình ảnh cho Triển khai là điều bình thường.  Có thể đạt được  *điều này* bằng cách cập nhật Triển khai trực tiếp trong cụm bằng cách sử dụng `kubectl set image` và một số bài viết/hướng dẫn vẫn thể hiện cách tiếp cận này.  Một giải pháp thay thế tốt hơn là yêu cầu quy trình của chúng tôi ghi lại thay đổi thẻ hình ảnh vào tệp YAML mô tả Triển khai và sau đó đưa thay đổi này  *trở lại kiểm soát phiên bản*.  Sau đó, chúng tôi có thể kích hoạt `kubectl apply` trên phiên bản mới của kho lưu trữ để thực hiện thay đổi.  Cách tiếp cận thứ hai được ưu tiên hơn vì chúng tôi có thể giữ YAML làm nguồn đáng tin cậy gần đúng cho cụm của mình trong trường hợp đó (chúng tôi sẽ thảo luận thêm về vấn đề này trong “GitOps” trên trang 446) nhưng cách tiếp cận trước là bước lặp lại có thể chấp nhận được khi di chuyển sang loại đường ống tự động gốc Kubernetes này.

### Gắn thẻ hình ảnh và siêu dữ liệu

Việc đặt tên và/hoặc tạo phiên bản cho hình ảnh là chủ đề được khách hàng đưa ra định kỳ và chúng tôi đã thấy một số mẫu phổ biến có tác dụng trong hầu hết các trường hợp.  Khi xây dựng hình ảnh ngoài quá trình phát triển, sử dụng hàm băm git làm thẻ sẽ hoạt động tốt. Các hàm băm git này không thể đọc được bằng con người, nhưng với các đường dẫn tự động hóa tại chỗ, điều đó thường không phải là một trình chặn và các hàm băm cung cấp một dấu vết tốt đẹp để quay trở lại cam kết. Bạn sẽ muốn thêm nhiều thẻ phiên bản mô tả hơn (ví dụ: SemVer) khi quy trình tiến triển để dễ dàng xem nhanh phiên bản nào được triển khai trong môi trường của bạn. Ngoài ra, hãy cân nhắc sử dụng các thẻ bất biến (hầu hết các cơ quan đăng ký đều hỗ trợ) để tránh ghi đè lên các thẻ hiện có và đảm bảo tính nhất quán khi kéo hình ảnh có cùng một thẻ vào môi trường.

Việc thêm siêu dữ liệu (nhãn) vào hình ảnh của bạn cùng với dữ liệu liên hệ của chủ sở hữu hình ảnh cũng có thể thực sự hữu ích và có thể cả thông tin về bản dựng. Siêu dữ liệu này có thể được báo cáo sau này hoặc được sử dụng trong công cụ khác, ví dụ: công cụ chính sách có thể cho phép một số quyền truy cập hình ảnh dựa trên các nhãn cụ thể.

**Continuous Delivery** **|** **443**

Khi triển khai ứng dụng lên Kubernetes, chúng tôi có hai loại tạo phẩm riêng biệt cần xem xét: mã và cấu hình cần thiết cho ứng dụng cũng như cách *xây dựng* ứng dụng đó và cấu hình về cách  *triển khai* ứng dụng đó.  Chúng tôi thường được yêu cầu cân nhắc về cách tốt nhất để sắp xếp các tạo phẩm này, trong đó một số người thích giữ *mọi thứ* liên quan đến một ứng dụng cùng nhau trong một cây duy nhất và những người khác lại thích giữ chúng riêng biệt.

Lời khuyên của chúng tôi thường là chọn con đường thứ hai vì những lý do sau:

- Mỗi mối quan tâm thường là trách nhiệm của một lĩnh vực hoặc nhóm riêng biệt trong tổ chức. Mặc dù các nhà phát triển nên biết cách ứng dụng của họ sẽ được triển khai và sẽ có đầu vào trong quy trình, nhưng cấu hình xung quanh kích thước, môi trường, việc đưa bí mật, v.v. chủ yếu là trách nhiệm của nền tảng hoặc nhóm vận hành.
- Các quyền bảo mật và yêu cầu kiểm tra có thể khác nhau đối với các kho lưu trữ mã so với các kho chứa các thành phần lạ, bí mật và cấu hình môi trường trong quy trình triển khai.

Sau khi chúng tôi có cấu hình triển khai trong một kho lưu trữ riêng biệt, thật dễ dàng làm theo cách quy trình triển khai có thể kiểm tra kho lưu trữ này trước tiên, sau đó chạy bản cập nhật thẻ hình ảnh (sử dụng `sed` hoặc thứ gì đó tương tự) và cuối cùng *kiểm tra lại thay đổi* *trong git* để đảm bảo rằng đó là nguồn thông tin chính xác của chúng tôi. Sau đó, chúng tôi có thể chạy `kubectl apply -` `f` trên các tệp kê khai đã thay đổi. Mô hình bắt buộc (hoặc *dựa trên đẩy*) này cung cấp khả năng kiểm tra tuyệt vời vì chúng tôi có thể tận dụng khả năng ghi nhật ký và báo cáo tích hợp do hệ thống kiểm soát phiên bản của chúng tôi cung cấp và dễ dàng xem các thay đổi diễn ra trong quy trình của chúng tôi, như được hiển thị trong Hình 15-4.

![Hình](/img/p466-115.jpg)

*Hình 15-4. Triển khai dựa trên đẩy.*

Tùy thuộc vào mức độ tự động hóa trong tổ chức của bạn, bạn có thể muốn có các chương trình khuyến mãi giữa các môi trường do quy trình xử lý và thậm chí triển khai được thực hiện trên các cụm Kubernetes khác nhau. Chắc chắn có nhiều cách để đạt được điều này với hầu hết các công cụ và một số sẽ có sự hỗ trợ gốc tốt hơn cho việc này so với những công cụ khác. Tuy nhiên, đây là lĩnh vực mà mô hình quy trình bắt buộc được mô tả trong tiểu mục này có thể khó thực hiện hơn vì chúng tôi phải lưu giữ khoảng không quảng cáo (và thông tin xác thực) cho từng cụm mà chúng tôi muốn sử dụng làm mục tiêu. Một thách thức khác của mệnh lệnh này (nơi chúng tôi có một công cụ tập trung thúc đẩy các thay đổi đối với môi trường của chúng tôi) là nếu quy trình bị gián đoạn vì lý do nào đó, chúng tôi cần đảm bảo rằng quy trình được khởi động lại hoặc điều chỉnh trở lại trạng thái lành mạnh.  Chúng tôi cũng cần duy trì giám sát và cảnh báo về quy trình triển khai của mình (bất kể chúng được triển khai như thế nào) để đảm bảo rằng chúng tôi biết các vấn đề triển khai nếu chúng phát sinh.

### Mẫu triển khai

Chúng tôi đã đề cập ngắn gọn ở cuối phần trước về nhu cầu giám sát các đường ống để đảm bảo chúng hoàn thành thành công. Tuy nhiên, khi triển khai các phiên bản ứng dụng mới, chúng tôi cũng cần một cách để theo dõi tình trạng của chúng và quyết định xem chúng tôi có cần giải quyết vấn đề hay quay lại trạng thái hoạt động trước đó hay không. Có một số mô hình mà các tổ chức có thể muốn triển khai.  Có toàn bộ sách dành riêng cho các mẫu này, nhưng chúng tôi sẽ trình bày ngắn gọn về chúng ở đây để chỉ ra cách bạn có thể triển khai chúng trong Kubernetes:

*Hoàng yến* Bản phát hành Canary là nơi phiên bản mới của ứng dụng được triển khai vào cụm và một tập hợp con lưu lượng truy cập (dựa trên siêu dữ liệu, người dùng hoặc một số thuộc tính khác) được chuyển hướng đến phiên bản mới. Điều này có thể được theo dõi chặt chẽ để đảm bảo rằng phiên bản mới (Canary) hoạt động giống như phiên bản trước hoặc ít nhất không dẫn đến tình huống lỗi. Tỷ lệ lưu lượng truy cập có thể tăng dần theo thời gian khi độ tin cậy tăng lên.

*Blue/green* Cách tiếp cận này tương tự như Canary nhưng liên quan đến việc cắt giảm lưu lượng truy cập lớn hơn.  Điều này có thể đạt được trên nhiều cụm (một trên phiên bản cũ, *xanh lam* và một trong các phiên bản mới, *xanh lục*) hoặc có thể đạt được trong cùng một cụm. Ý tưởng ở đây là chúng tôi có thể kiểm tra xem việc triển khai dịch vụ có hoạt động như dự định hay không và thực hiện một số thử nghiệm trên môi trường mà người dùng không gặp phải trước khi chuyển lưu lượng truy cập sang phiên bản mới.  Nếu chúng tôi thấy lỗi tăng cao, chúng tôi có thể cắt giảm lưu lượng truy cập. Tất nhiên, có thêm sắc thái trong cách tiếp cận này vì ứng dụng của bạn có thể cần xử lý trạng thái, phiên và các mối quan tâm khác một cách khéo léo.

**Continuous Delivery** **|** **445**

*Thử nghiệm A/B* Tương tự như Canary, chúng tôi có thể tung ra một phiên bản ứng dụng có thể chứa một số hành vi khác nhau nhắm vào một nhóm nhỏ người tiêu dùng. Chúng tôi có thể thu thập số liệu và phân tích về kiểu sử dụng của phiên bản mới để đưa ra quyết định về việc nên quay lại hay chuyển tiếp hay mở rộng thử nghiệm. Những mẫu này đưa chúng tôi đến trạng thái mong muốn là có thể tách *việc triển khai* các ứng dụng của chúng tôi khỏi *bản phát hành* của chúng tới người tiêu dùng bằng cách cho phép chúng tôi kiểm soát thời điểm bật các tính năng và/hoặc phiên bản mới.  Những phương pháp thực hành này rất hữu ích trong việc giảm thiểu rủi ro khi triển khai các thay đổi trong môi trường của chúng ta. Hầu hết các mẫu này được triển khai thông qua một số loại dịch chuyển lưu lượng mạng. Trong Kubernetes, chúng tôi có một số khả năng và nguyên tắc mạng rất phong phú giúp việc triển khai các mẫu này trở nên khả thi.  Một công cụ nguồn mở hỗ trợ các mẫu này (ngoài các giải pháp lưới dịch vụ khác nhau) là Flagger. Flagger chạy như một bộ điều khiển trong cụm Kubernetes và theo dõi các thay đổi đối với trường hình ảnh của tài nguyên Triển khai.  Nó đưa ra nhiều tùy chọn có thể điều chỉnh để kích hoạt các mẫu trước đó bằng cách lập trình cấu hình lưới dịch vụ cơ bản để chuyển lưu lượng truy cập một cách thích hợp. Nó cũng bổ sung khả năng theo dõi tình trạng của các phiên bản mới được triển khai và tiếp tục hoặc tạm dừng cũng như hoàn nguyên quá trình triển khai. Chúng tôi chắc chắn thấy được giá trị của việc xem xét Flagger và các giải pháp khác trong lĩnh vực này. Tuy nhiên, chúng tôi thấy các cách tiếp cận này thường được đề cập nhiều hơn như một phần của giai đoạn thứ hai hoặc thứ ba trong hành trình Kubernetes của tổ chức, do cả hai đều phụ thuộc vào độ phức tạp bổ sung (lưới dịch vụ là cần thiết để kích hoạt hầu hết các mẫu) và giới thiệu.

### GitOps

Cho đến nay, chúng tôi đã xem xét việc thêm giai đoạn triển khai dựa trên lực đẩy vào quy trình phân phối của bạn cho Kubernetes. Một mô hình thay thế mới nổi trong không gian triển khai là GitOps. Thay vì bắt buộc phải đưa ra các thay đổi đối với cụm, mô hình GitOps có bộ điều khiển liên tục điều hòa nội dung của kho lưu trữ git với các tài nguyên đang chạy trong cụm, như trong Hình 15-5. Mô hình này mang lại trải nghiệm tương thích chặt chẽ với vòng điều khiển mà chúng tôi có được với chính Kubernetes.  Hai công cụ chính trong không gian GitOps là ArgoCD và Flux và cả hai nhóm đang làm việc cùng nhau trên một công cụ chung để củng cố các công cụ tương ứng của họ.

![Hình](/img/p469-116.jpg)

*Hình 15-5. Luồng GitOps.*

Có một số lợi ích chính của mô hình này:

- Về bản chất, nó có tính chất khai báo, do đó, bất kỳ vấn đề nào với bản thân quá trình triển khai (công cụ đang ngừng hoạt động, v.v.) hoặc các hoạt động triển khai bị xóa đặc biệt sẽ dẫn đến (đã cố gắng) điều chỉnh về trạng thái tốt.
- Git trở thành nguồn thông tin đáng tin cậy duy nhất của chúng tôi và chúng tôi có thể tận dụng kiến thức chuyên môn hiện có cũng như sự quen thuộc với công cụ này, ngoài việc có được nhật ký kiểm tra chặt chẽ về các thay đổi theo mặc định. Chúng tôi có thể sử dụng quy trình làm việc yêu cầu kéo làm cổng cho các thay đổi đối với cụm của mình và tích hợp với công cụ bên ngoài theo yêu cầu thông qua các điểm mở rộng mà hầu hết các hệ thống kiểm soát phiên bản đều hiển thị (webhooks, quy trình làm việc, hành động, v.v.).

Tuy nhiên, mô hình này không phải không có nhược điểm.  Đối với những tổ chức thực sự muốn sử dụng git làm nguồn thông tin *duy nhất* của mình, điều này có nghĩa là giữ dữ liệu bí mật trong kiểm soát phiên bản.  Một số dự án đã xuất hiện trong những năm gần đây để giải quyết vấn đề này, trong đó dự án nổi tiếng nhất là Bí mật bị niêm phong của Bitnami. Dự án đó cho phép các phiên bản Bí mật được mã hóa được đưa vào một kho lưu trữ và sau đó được giải mã sau khi áp dụng cho cụm (để có sẵn cho các ứng dụng).  Chúng ta sẽ thảo luận về phương pháp này nhiều hơn ở Chương 5. Chúng tôi cũng cần đảm bảo rằng chúng tôi đang theo dõi tình trạng đồng bộ hóa trạng thái hiện tại.  Nếu quy trình dựa trên cơ chế đẩy và không thành công, chúng tôi sẽ thấy quy trình bị lỗi. Tuy nhiên, vì cách tiếp cận GitOps mang tính khai báo nên chúng ta cần đảm bảo nhận được cảnh báo nếu trạng thái được quan sát (trong cụm) và trạng thái được khai báo (trong git) vẫn khác nhau trong một khoảng thời gian dài.

**Continuous Delivery** **|** **447**

Việc sử dụng GitOps ngày càng tăng là một xu hướng mà chúng tôi thấy trong lĩnh vực này, mặc dù đây chắc chắn là một sự thay đổi mô hình so với các mô hình dựa trên lực đẩy truyền thống hơn. Không phải tất cả các ứng dụng đều triển khai nguyên trạng một cách rõ ràng với một ứng dụng phẳng của tài nguyên YAML và có thể cần phải xây dựng theo thứ tự và một số tập lệnh ban đầu khi các tổ chức chuyển sang phương pháp này. Điều quan trọng nữa là bạn phải nhận thức được các công cụ có thể tạo, sửa đổi hoặc xóa tài nguyên trong vòng đời của chúng vì những công cụ này đôi khi cần được điều chỉnh một chút để phù hợp với mô hình GitOps. Một ví dụ về điều này sẽ là một bộ điều khiển chạy trong cụm và theo dõi CRD cụ thể, sau đó tạo trực tiếp nhiều tài nguyên khác thông qua API Kubernetes. Nếu chạy ở chế độ *nghiêm ngặt*, công cụ GitOps có thể xóa các tài nguyên được tạo động đó vì chúng không nằm trong nguồn sự thật duy nhất (git repo). Tất nhiên, việc xóa các tài nguyên *không xác định* này có thể được mong muốn trong hầu hết các trường hợp và là một trong những thuộc tính *tích cực* của GitOps. Tuy nhiên, bạn tuyệt đối nên lưu ý đến các tình huống trong đó các thay đổi có thể cố tình xảy ra ngoài phạm vi từ kho git có thể phá vỡ mô hình và cần phải được xử lý. **Tóm tắt** Trong chương này, chúng ta đã xem xét quá trình lấy mã nguồn vào vùng chứa và triển khai trên cụm Kubernetes.  Nhiều giai đoạn và nguyên tắc mà bạn đã quen thuộc (xây dựng/kiểm tra, CI, CD, v.v.) vẫn áp dụng trong môi trường vùng chứa/Kubernetes nhưng với công cụ khác.  Đồng thời, một số khái niệm (như GitOps) có thể sẽ mới, được xây dựng dựa trên các khái niệm có trong chính Kubernetes để nâng cao độ tin cậy và bảo mật trong các mô hình triển khai hiện có.

Có nhiều công cụ trong không gian này có thể kích hoạt nhiều luồng và mẫu khác nhau. Tuy nhiên, một trong những điểm mấu chốt rút ra từ chương này là tầm quan trọng của việc quyết định mức độ (hoặc ít) để mỗi phần của quy trình này được tiếp xúc với các nhóm khác nhau trong tổ chức.  Có thể các nhóm phát triển đã tương tác với Kubernetes và đủ tự tin để viết các tạo phẩm xây dựng và triển khai (hoặc ít nhất là có đầu vào quan trọng). Hoặc có thể mong muốn là trừu tượng hóa tất cả các chi tiết cơ bản khỏi các nhóm phát triển để giảm bớt những lo ngại về quy mô và tiêu chuẩn hóa, đồng thời gây thêm gánh nặng cho các nhóm nền tảng trong việc áp dụng các nền tảng và tự động hóa liên quan.

